/* Space Vanta — POOL-02 Global PDP Runtime (L5@v01)
 * - 4-state studio gallery switching (keyboard + click) with Zero-Reset
 * - Trilocale US/UK/CA pricing & tax note (ZERO HK$)
 * - L-PDP-01 Edge DDP Passport (shipping-intelligence POST /quote, 3000ms abort, silent hide on timeout/empty)
 * - Z1 Add-to-Box via window.SVCart.add() with 2500ms idempotency lock
 * - Accessible Lab-Verified drawer with Esc & backdrop close
 */
(function (global) {
  'use strict';

  var TIMEOUT_MS = 3000;
  var IDEMPOTENCY_MS = 2500;

  var MARKETS = {
    US: { code: 'US', currency: 'USD', symbol: '$', tax: 'Priced & billed in USD · Duties & taxes included at checkout.' },
    UK: { code: 'UK', currency: 'GBP', symbol: '£', tax: 'Priced & billed in GBP · VAT & duties included (orders under £135 ship duty-free).' },
    CA: { code: 'CA', currency: 'CAD', symbol: 'C$', tax: 'Priced & billed in CAD · All duties & GST included.' }
  };

  var STAGE_LABELS = [
    '01 · Macro Texture (4000K Warm Studio)',
    '02 · 30-Second Daily Preparation',
    '03 · Factory-Sealed Origin Pouch',
    '04 · Dongguan English Compliance Over-Label'
  ];

  function normalizeMarket(raw) {
    var s = String(raw || '').toLowerCase().trim();
    if (s === 'uk' || s === 'gb' || s === 'en-gb' || s.indexOf('/en-gb') === 0) return 'UK';
    if (s === 'ca' || s === 'en-ca' || s.indexOf('/en-ca') === 0) return 'CA';
    return 'US';
  }

  function detectMarket(root) {
    if (global.SVGlobalHeader && typeof global.SVGlobalHeader.getMarket === 'function') {
      return normalizeMarket(global.SVGlobalHeader.getMarket());
    }
    try {
      var qs = new URLSearchParams((global.location && global.location.search) || '');
      var qm = qs.get('sv_market') || qs.get('market');
      if (qm) return normalizeMarket(qm);
      var path = String((global.location && global.location.pathname) || '').toLowerCase();
      if (path.indexOf('/en-gb') === 0) return 'UK';
      if (path.indexOf('/en-ca') === 0) return 'CA';
    } catch (_e) {}
    return normalizeMarket(root.getAttribute('data-sv-default-market') || 'US');
  }

  function getShippingQuoteEndpoint() {
    if (global.SpaceVanta && global.SpaceVanta.api && typeof global.SpaceVanta.api.url === 'function') {
      return global.SpaceVanta.api.url('shipping', '/quote') || '';
    }
    var dna = document.querySelector('[data-sv-dna]');
    var base = dna ? (dna.getAttribute('data-endpoint-shipping') || '') : '';
    return base ? base.replace(/\/+$/, '') + '/quote' : '';
  }

  function formatMoney(cents, marketCode) {
    var m = MARKETS[normalizeMarket(marketCode)] || MARKETS.US;
    var val = Number(cents);
    if (!isFinite(val)) val = 0;
    return m.symbol + (val / 100).toFixed(2);
  }

  function bootPdp(root) {
    if (!root || root.getAttribute('data-sv-pdp-ready') === '1') return;
    root.setAttribute('data-sv-pdp-ready', '1');

    var activeMarket = detectMarket(root);
    var activeCents = parseInt(root.getAttribute('data-sv-price-cents') || '2200', 10) || 2200;
    var activeVariantId = root.getAttribute('data-sv-default-variant') || root.getAttribute('data-sv-product-id') || 'pdp-item-01';
    var qty = 1;
    var lastAddTs = 0;

    var stageButtons = root.querySelectorAll('[data-sv-stage-btn]');
    var stagePanels = root.querySelectorAll('[data-sv-stage-panel]');
    var specimenState = root.querySelector('[data-sv-specimen-state]');
    var stageCap = root.querySelector('[data-sv-stage-cap]');
    var priceEl = root.querySelector('[data-sv-pdp-price]');
    var taxNoteEl = root.querySelector('[data-sv-pdp-tax-note]');
    var ddpCard = root.querySelector('[data-sv-ddp-passport]');
    var ddpSummaryEl = root.querySelector('[data-sv-ddp-summary]');
    var ddpEtaEl = root.querySelector('[data-sv-ddp-eta]');
    var qtyValEl = root.querySelector('[data-sv-qty-val]');
    var addBtn = root.querySelector('[data-sv-pdp-add]');
    var feedbackEl = root.querySelector('[data-sv-pdp-feedback]');
    var engraveInput = root.querySelector('[data-sv-pdp-engrave-input]');
    var labDrawer = root.querySelector('[data-sv-pdp-lab-drawer]');

    function setStage(idx) {
      var n = Math.max(0, Math.min(3, parseInt(idx, 10) || 0));
      for (var i = 0; i < stageButtons.length; i++) {
        stageButtons[i].setAttribute('aria-pressed', String(i === n));
      }
      if (stagePanels.length > 1) {
        for (var j = 0; j < stagePanels.length; j++) {
          stagePanels[j].hidden = j !== n;
        }
      } else {
        if (specimenState) specimenState.textContent = STAGE_LABELS[n];
        if (stageCap) stageCap.textContent = STAGE_LABELS[n];
      }
    }

    for (var sIdx = 0; sIdx < stageButtons.length; sIdx++) {
      (function (btn) {
        btn.addEventListener('click', function () {
          setStage(btn.getAttribute('data-sv-stage-btn'));
        });
      })(stageButtons[sIdx]);
    }

    function syncPriceAndMarket() {
      var m = MARKETS[normalizeMarket(activeMarket)] || MARKETS.US;
      if (priceEl) priceEl.textContent = formatMoney(activeCents, activeMarket);
      if (taxNoteEl) taxNoteEl.textContent = m.tax;
    }

    // L-PDP-01: Edge DDP Passport (3000ms hard abort; silent hide on timeout/empty)
    function fetchDdpPassport() {
      if (!ddpCard) return;
      var ep = getShippingQuoteEndpoint();
      if (!ep) {
        ddpCard.hidden = true;
        return;
      }
      var m = MARKETS[normalizeMarket(activeMarket)] || MARKETS.US;
      var ctl = typeof AbortController === 'function' ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctl) ctl.abort(); }, TIMEOUT_MS);
      fetch(ep, {
        method: 'POST',
        credentials: 'omit',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          country: m.code,
          currency: m.currency,
          productIds: [root.getAttribute('data-sv-product-id') || activeVariantId],
          subtotalCents: activeCents * qty
        }),
        signal: ctl ? ctl.signal : undefined
      }).then(function (res) {
        clearTimeout(timer);
        if (!res || !res.ok) throw new Error('HTTP');
        return res.json();
      }).then(function (data) {
        var passport = data && (data.ddpPassport || data.edgePassport || null);
        var summary = passport && typeof passport.summary === 'string' ? passport.summary.trim() : '';
        var eta = passport && typeof passport.eta === 'string' ? passport.eta.trim() : '';
        if (!summary && data && data.shippingProgress && typeof data.shippingProgress.copy === 'string') {
          summary = data.shippingProgress.copy.trim();
        }
        if (!summary || /HK\$|PLACEHOLDER/i.test(summary)) {
          ddpCard.hidden = true;
          return;
        }
        if (ddpSummaryEl) ddpSummaryEl.textContent = summary;
        if (ddpEtaEl) {
          ddpEtaEl.textContent = eta;
          ddpEtaEl.hidden = !eta;
        }
        ddpCard.hidden = false;
      }).catch(function () {
        clearTimeout(timer);
        ddpCard.hidden = true;
      });
    }

    // Variant switching
    var pills = root.querySelectorAll('[data-sv-variant-pill]');
    for (var pIdx = 0; pIdx < pills.length; pIdx++) {
      pills[pIdx].addEventListener('click', function (e) {
        var btn = e.currentTarget;
        for (var k = 0; k < pills.length; k++) pills[k].setAttribute('aria-checked', 'false');
        btn.setAttribute('aria-checked', 'true');
        activeVariantId = btn.getAttribute('data-sv-variant-id') || activeVariantId;
        var nextCents = parseInt(btn.getAttribute('data-sv-variant-cents') || '', 10);
        if (isFinite(nextCents) && nextCents > 0) activeCents = nextCents;
        syncPriceAndMarket();
      });
    }

    // Quantity stepper
    var decBtn = root.querySelector('[data-sv-qty-dec]');
    var incBtn = root.querySelector('[data-sv-qty-inc]');
    if (decBtn) decBtn.addEventListener('click', function () {
      qty = Math.max(1, qty - 1);
      if (qtyValEl) qtyValEl.textContent = String(qty);
    });
    if (incBtn) incBtn.addEventListener('click', function () {
      qty = Math.min(20, qty + 1);
      if (qtyValEl) qtyValEl.textContent = String(qty);
    });

    // Add to Everyday Box (2500ms idempotency lock)
    if (addBtn) {
      addBtn.addEventListener('click', function () {
        var now = Date.now();
        if (now - lastAddTs < IDEMPOTENCY_MS) return;
        lastAddTs = now;
        var titleEl = root.querySelector('[data-sv-slot="product_title"]');
        var title = titleEl ? titleEl.textContent.trim() : 'Lab-Verified Single Item';
        var engrave = engraveInput ? engraveInput.value.trim() : '';
        var payload = {
          skuId: root.getAttribute('data-sv-product-id') || activeVariantId,
          variantId: activeVariantId,
          title: title,
          unitPriceCents: activeCents,
          qty: qty,
          pool: engrave ? 'MTO' : 'In-Stock',
          properties: engrave ? { _sv_engraving: engrave } : undefined
        };
        if (global.SVCart && typeof global.SVCart.add === 'function') {
          global.SVCart.add(payload).then(function (res) {
            if (feedbackEl) {
              feedbackEl.textContent = 'Added ' + qty + ' to your box.';
              feedbackEl.hidden = false;
            }
            if (res && res.ok && typeof global.SVCart.openDrawer === 'function') {
              global.SVCart.openDrawer(addBtn);
            }
          });
        } else if (feedbackEl) {
          feedbackEl.textContent = 'Added ' + qty + ' to your box.';
          feedbackEl.hidden = false;
        }
      });
    }

    // Accessible Lab-Verified Drawer
    var returnFocus = null;
    function openLabDrawer(trigger) {
      if (!labDrawer) return;
      if (document.body && labDrawer.parentNode !== document.body) {
        document.body.appendChild(labDrawer);
      }
      returnFocus = trigger || document.activeElement;
      labDrawer.hidden = false;
      var closeBtn = labDrawer.querySelector('[data-sv-close-lab-drawer]');
      if (closeBtn) closeBtn.focus();
    }
    function closeLabDrawer() {
      if (!labDrawer || labDrawer.hidden) return;
      labDrawer.hidden = true;
      if (returnFocus && typeof returnFocus.focus === 'function') returnFocus.focus();
      returnFocus = null;
    }
    root.addEventListener('click', function (e) {
      var trigger = e.target && e.target.closest ? e.target.closest('[data-sv-open-lab-drawer]') : null;
      if (trigger) openLabDrawer(trigger);
    });
    if (labDrawer) {
      labDrawer.addEventListener('click', function (e) {
        if (e.target === labDrawer || (e.target.closest && e.target.closest('[data-sv-close-lab-drawer]'))) {
          closeLabDrawer();
        }
      });
    }
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeLabDrawer();
    });

    global.addEventListener('sv:shell:market-change', function (e) {
      var next = e && e.detail && e.detail.market ? normalizeMarket(e.detail.market) : '';
      if (next && next !== activeMarket) {
        activeMarket = next;
        syncPriceAndMarket();
        fetchDdpPassport();
      }
    });

    syncPriceAndMarket();
    fetchDdpPassport();
  }

  function boot() {
    var nodes = document.querySelectorAll('[data-sv-blueprint="page-pdp"]');
    for (var i = 0; i < nodes.length; i++) bootPdp(nodes[i]);
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
    else boot();
  }
})(typeof window !== 'undefined' ? window : globalThis);
