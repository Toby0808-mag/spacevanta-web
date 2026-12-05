/* Space Vanta — POOL-09 Privilege Hub Runtime (L5@v02 Wave 1)
 * - Populates seasonal $0 tasting wall from SpaceVanta.catalog (unique per-SKU imagery, zero corner Lab-Verified badges)
 * - Live promotion Worker read-only probe with 3000ms AbortController silent fallback
 * - Carries selected tasting specimen into /pages/bundles?tasting=&from=privilege
 */
(function (global) {
  'use strict';

  var TIMEOUT_MS = 3000;
  var STORAGE_KEY = 'sv_privilege_sample_v1';

  function getPromotionEndpoint() {
    if (global.SpaceVanta && global.SpaceVanta.api && typeof global.SpaceVanta.api.url === 'function') {
      return global.SpaceVanta.api.url('promotion', '/member') || '';
    }
    var dna = document.querySelector('[data-sv-dna]');
    var base = dna ? (dna.getAttribute('data-endpoint-promotion') || '') : '';
    return base ? base.replace(/\/+$/, '') + '/member' : '';
  }

  function detectMarket() {
    var p = String((global.location && global.location.pathname) || '').toLowerCase();
    if (/^\/en-gb(\/|$)/.test(p)) return { code: 'gb', prefix: '/en-gb', isCA: false };
    if (/^\/en-ca(\/|$)/.test(p)) return { code: 'ca', prefix: '/en-ca', isCA: true };
    return { code: 'us', prefix: /^\/en-us(\/|$)/.test(p) ? '/en-us' : '', isCA: false };
  }

  function el(tag, cls, attrs) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, String(attrs[k]));
      });
    }
    return n;
  }

  function cleanTitle(raw) {
    return String(raw || 'Seasonal Tasting Specimen')
      .replace(/\bP[1-5]-\d{2}[A-Z]?\b/g, '')
      .replace(/\(SV English Sleeve\)/gi, '')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  function bootPrivilege(root) {
    if (!root || root.getAttribute('data-sv-prv-ready') === '1') return;
    root.setAttribute('data-sv-prv-ready', '1');

    var market = detectMarket();
    var grid = root.querySelector('[data-sv-prv-grid]');
    var statusEl = root.querySelector('[data-sv-prv-selected-status]');
    var bundleCtas = Array.prototype.slice.call(root.querySelectorAll('[data-sv-prv-bundle-cta]'));
    var workerText = root.querySelector('[data-sv-prv-worker-text]');
    var selectedSku = '';

    function selectSample(skuId, sampleName) {
      selectedSku = skuId;
      var cards = root.querySelectorAll('[data-sv-prv-sample]');
      var pickBtns = root.querySelectorAll('[data-sv-prv-pick]');
      for (var i = 0; i < cards.length; i++) {
        cards[i].setAttribute('data-sv-selected', String(cards[i].getAttribute('data-sv-prv-sample') === skuId));
      }
      for (var b = 0; b < pickBtns.length; b++) {
        var isMatch = pickBtns[b].getAttribute('data-sv-prv-pick') === skuId;
        pickBtns[b].setAttribute('aria-pressed', String(isMatch));
        pickBtns[b].textContent = isMatch ? 'Selected for My Box ($0.00)' : 'Pick This Specimen ($0.00)';
      }
      if (statusEl) {
        statusEl.textContent = 'Selected for next box: ' + sampleName + ' ($0.00)';
      }
      var targetHref = market.prefix + '/pages/bundles?tasting=' + encodeURIComponent(skuId) + '&from=privilege';
      bundleCtas.forEach(function (cta) { cta.setAttribute('href', targetHref); });
      try { global.localStorage.setItem(STORAGE_KEY, skuId); } catch (_) {}
    }

    function renderWall() {
      if (!grid) return;
      var cat = global.SpaceVanta && global.SpaceVanta.catalog;
      var picks = [];
      if (cat && typeof cat.query === 'function') {
        if (market.isCA) {
          picks = (cat.query({ eligible: true, pool: 'pool_4', market: 'ca' }) || []).slice(0, 2)
            .concat((cat.query({ eligible: true, pool: 'pool_5', market: 'ca' }) || []).slice(0, 1));
        } else {
          picks = (cat.query({ eligible: true, pool: 'pool_1', market: market.code }) || []).slice(0, 1)
            .concat((cat.query({ eligible: true, pool: 'pool_2', market: market.code }) || []).slice(0, 1))
            .concat((cat.query({ eligible: true, pool: 'pool_3', market: market.code }) || []).slice(0, 1));
        }
      }
      var frag = document.createDocumentFragment();
      picks.forEach(function (it, idx) {
        var title = cleanTitle(it.title);
        var card = el('article', 'sv-prv-card', {
          'data-sv-depth': 'L2',
          'data-sv-prv-sample': it.skuId,
          'data-sv-selected': idx === 0 ? 'true' : 'false'
        });

        var media = el('div', 'sv-prv-card__media');
        var img = el('img', '', {
          src: cat ? cat.resolveCardImage(it) : '',
          alt: title + ' seasonal tasting specimen',
          width: '400',
          height: '300',
          loading: idx === 0 ? 'eager' : 'lazy',
          decoding: 'async'
        });
        media.appendChild(img);

        var body = el('div', 'sv-prv-card__body');
        var h3 = el('h3');
        h3.textContent = title;

        var desc = el('p');
        desc.textContent = (it.maker || 'Space Vanta Small-Batch Maker') + ' · Allergen & English label verified prior to parcel sealing.';

        var meta = el('p', 'sv-prv-card__meta');
        var dietTxt = (it.dietTags && it.dietTags.length) ? it.dietTags.join(' · ') : 'Clean-Label Specimen';
        var batchTxt = 'Batch ' + String(it.labReportRef || 'Archive').replace(/^CNAS-/i, '#');
        meta.textContent = dietTxt + ' · ' + batchTxt;

        var z1Wrap = el('div', 'sv-prv-card__z1', { 'data-sv-zone': 'Z1' });
        var priceTag = el('span', 'sv-prv-card__price', { 'data-sv-price': '' });
        priceTag.textContent = '$0.00 with Box';
        var pickBtn = el('button', 'sv-prv-select-btn sv-btn--solid', {
          type: 'button',
          'data-sv-btn': 'solid',
          'data-sv-prv-pick': it.skuId,
          'aria-pressed': idx === 0 ? 'true' : 'false'
        });
        pickBtn.textContent = idx === 0 ? 'Selected for My Box ($0.00)' : 'Pick This Specimen ($0.00)';
        pickBtn.addEventListener('click', function () {
          selectSample(it.skuId, title);
        });
        z1Wrap.appendChild(priceTag);
        z1Wrap.appendChild(pickBtn);

        body.appendChild(h3);
        body.appendChild(desc);
        body.appendChild(meta);
        body.appendChild(z1Wrap);
        card.appendChild(media);
        card.appendChild(body);
        frag.appendChild(card);
      });
      grid.replaceChildren(frag);
      if (picks.length && !selectedSku) {
        selectSample(picks[0].skuId, cleanTitle(picks[0].title));
      }
    }

    var ep = getPromotionEndpoint();
    if (workerText && ep) {
      var ctl = typeof AbortController === 'function' ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctl) ctl.abort(); }, TIMEOUT_MS);
      fetch(ep, {
        method: 'GET',
        credentials: 'omit',
        headers: { 'Accept': 'application/json' },
        signal: ctl ? ctl.signal : undefined
      }).then(function (res) {
        clearTimeout(timer);
        if (!res || !res.ok) throw new Error('HTTP');
        return res.json();
      }).then(function (data) {
        if (data && (data.eligible === true || data.tastingEligible === true)) {
          var msg = typeof data.copy === 'string' && data.copy.trim() && !/HK\$|HKD/i.test(data.copy)
            ? data.copy.trim()
            : 'Active: 1 complimentary $0 Privilege Tasting Specimen rides free inside your next consolidated box.';
          workerText.textContent = msg;
        }
      }).catch(function () {
        clearTimeout(timer);
      });
    }

    var cat = global.SpaceVanta && global.SpaceVanta.catalog;
    if (cat && typeof cat.loadSeed === 'function') {
      cat.loadSeed().then(renderWall);
    } else {
      renderWall();
    }
  }

  function bootAll() {
    var nodes = document.querySelectorAll('.sv-prv');
    for (var i = 0; i < nodes.length; i++) bootPrivilege(nodes[i]);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootAll);
  else bootAll();
})(typeof window !== 'undefined' ? window : globalThis);
