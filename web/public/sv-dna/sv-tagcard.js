/**
 * SpaceVanta Global SV-TagCard Runtime (web/public/sv-dna/sv-tagcard.js · B-gen L5@v02)
 * Priority: product.metafields.sv_fulfillment.mode/air_eligible > product.tags > market context
 * Exports window.SVDNA.renderTagCard(meta) & auto-hydrates [data-sv-tagcard] nodes.
 */
(function (global) {
  'use strict';

  var SVDNA = (global.SVDNA = global.SVDNA || {});
  if (SVDNA.renderTagCard) return;

  function resolveMeta(raw) {
    var m = raw || {};
    var tags = Array.isArray(m.tags) ? m.tags.join(',').toLowerCase() : String(m.tags || '').toLowerCase();
    var mode = String(m.mode || '').toLowerCase();
    if (!mode) {
      if (tags.indexOf('sv_mto:bespoke') >= 0 || tags.indexOf('bespoke-mto') >= 0) mode = 'bespoke_mto';
      else if (tags.indexOf('sv_mto:48h') >= 0 || tags.indexOf('sv_pool:pool-5') >= 0 || tags.indexOf('pool-5') >= 0) mode = 'mto_express';
      else mode = 'regular';
    }
    var airEligible = m.airEligible === true || m.air_eligible === true || tags.indexOf('sv_route:air') >= 0;
    var path = String((global.location && global.location.pathname) || '/').toLowerCase();
    var isGB = /^\/[a-z]{2}-gb(?=\/|$)/.test(path) || m.market === 'gb';
    if (isGB) airEligible = true;
    var size = m.size === 'detail' ? 'detail' : 'card';
    return { mode: mode, airEligible: airEligible, isGB: isGB, size: size };
  }

  function renderTagCard(rawMeta) {
    var meta = resolveMeta(rawMeta);
    var wrap = document.createElement('span');
    wrap.className = 'sv-tagcard' + (meta.size === 'detail' ? ' sv-tagcard--detail' : '');
    wrap.setAttribute('data-sv-tagcard-rendered', 'true');
    wrap.setAttribute('data-sv-mode', meta.mode);

    var mainSeg = document.createElement('span');
    if (meta.mode === 'mto_express' || meta.mode === 'bespoke_mto') {
      mainSeg.className = 'sv-tagcard__seg sv-tagcard__seg--mto';
      var mtoSpan = document.createElement('span');
      mtoSpan.setAttribute('translate', 'no');
      mtoSpan.className = 'notranslate';
      mtoSpan.textContent = 'MTO';
      mainSeg.appendChild(mtoSpan);
      var suffix = meta.mode === 'bespoke_mto'
        ? ''
        : (meta.size === 'detail' ? ' · +48h Laser/Cut' : ' · 48h–7d');
      if (meta.mode === 'bespoke_mto') {
        mainSeg.insertBefore(document.createTextNode('Bespoke '), mtoSpan);
      } else {
        if (meta.size === 'detail') mainSeg.insertBefore(document.createTextNode('Studio '), mtoSpan);
        mainSeg.appendChild(document.createTextNode(suffix));
      }
    } else {
      mainSeg.className = 'sv-tagcard__seg sv-tagcard__seg--regular';
      var dot = document.createElement('span');
      dot.className = 'sv-tagcard__dot';
      dot.setAttribute('aria-hidden', 'true');
      mainSeg.appendChild(dot);
      mainSeg.appendChild(document.createTextNode(meta.size === 'detail' ? 'Regular Stock · 24–48h' : 'Regular · Ready'));
    }
    wrap.appendChild(mainSeg);

    if (meta.airEligible) {
      var airSeg = document.createElement('span');
      airSeg.className = 'sv-tagcard__seg sv-tagcard__seg--air';
      airSeg.textContent = meta.size === 'detail'
        ? (meta.isGB ? 'Air Express DDP · 6–12d' : 'Air DDP Eligible')
        : 'Air DDP';
      wrap.appendChild(airSeg);
    }

    return wrap;
  }

  function hydrateAll() {
    var nodes = document.querySelectorAll('[data-sv-tagcard]:not([data-sv-tagcard-hydrated="true"])');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      el.setAttribute('data-sv-tagcard-hydrated', 'true');
      var rendered = renderTagCard({
        mode: el.getAttribute('data-sv-mode') || '',
        tags: el.getAttribute('data-sv-tags') || '',
        airEligible: el.getAttribute('data-sv-air') === 'true',
        size: el.getAttribute('data-sv-size') || 'card'
      });
      el.textContent = '';
      el.appendChild(rendered);
    }
  }

  SVDNA.renderTagCard = renderTagCard;
  SVDNA.hydrateTagCards = hydrateAll;

  if (document.readyState !== 'loading') hydrateAll();
  else document.addEventListener('DOMContentLoaded', hydrateAll);
})(window);
