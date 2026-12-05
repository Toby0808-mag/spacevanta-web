/* Space Vanta — POOL-08 Custom Studio MTO Dual-Track Interactive Runtime (L5@v02 Wave 1)
 * - Dynamically populates Express Studio cards from SpaceVanta.catalog (unique 4000K specimen images / placeholders)
 * - Interactive engraving / specification calibration + ?track=express|bespoke locator
 * - Live mto-status Worker probe & $0 quote inquiry POST (3000ms abort timeout silent fallback)
 * - Zero internal jargon (no TRACK A / TRACK B / POOL 5 / P5-05 in visible UI)
 */
(function (global) {
  'use strict';

  var TIMEOUT_MS = 3000;

  var EXPRESS_COPY_EYEBROWS = [
    '48H LASER STUDIO · MADE TO ORDER',
    '72H SMALL-LOT ROASTERY · ROASTED TO ORDER',
    '48H PRECISION CUT · CUSTOM SIZING'
  ];

  var TARIFF_RULES = {
    US: {
      highlight: 'US Highlighted Route: Sintered Stone Counter Bars & Compact Brushed-Steel Coffee Consoles (30–45d Sea DDP, zero standard appliances).',
      rows: [
        ['Sintered Stone Narrow Coffee Bar', '60–140 cm', '30–45 cm', 'Open · Sea DDP Verified'],
        ['Brushed 304 Steel Prep Console', '50–120 cm', '30–40 cm', 'Open · Sea DDP Verified']
      ],
      categories: [
        ['sintered-stone-bar', 'Sintered Stone Counter Bar (US Open)'],
        ['steel-prep-console', 'Brushed 304 Steel Prep Console (US Open)']
      ],
      blockedTitle: 'Automatic High-Tariff Interception Active (US)',
      blockedCopy: 'Bedroom furniture, full kitchen cabinetry, and mattresses are automatically locked out on US routes to avoid punitive AD/CVD tariffs.',
      blockedItems: ['Bedroom Furniture (Blocked)', 'Kitchen Cabinetry (Blocked)', 'Mattresses (Blocked)']
    },
    UK: {
      highlight: 'UK 0% Duty Highlight: Custom Alcove Cabinets, Radiator Covers (0% UK Customs Duty) & Sintered Stone Counter Bars.',
      rows: [
        ['Custom Timber Alcove Cabinet', '60–180 cm', '28–42 cm', 'UK 0% Duty Highlight · Sea DDP'],
        ['Architectural Radiator Cover', '70–160 cm', '18–26 cm', 'UK 0% Duty Highlight · Sea DDP'],
        ['Sintered Stone Narrow Coffee Bar', '60–140 cm', '30–45 cm', 'Open · Sea DDP Verified']
      ],
      categories: [
        ['alcove-cabinet', '0% Duty Alcove Cabinet (UK Highlight)'],
        ['radiator-cover', '0% Duty Radiator Cover (UK Highlight)'],
        ['sintered-stone-bar', 'Sintered Stone Counter Bar (UK Open)']
      ],
      blockedTitle: 'UK Compliance & Clean Scope Filter Active',
      blockedCopy: 'Standard electrical countertop appliances are excluded. Custom timber & sintered stone architectural joinery clears smoothly under UK Sea DDP.',
      blockedItems: ['Standard Small Appliances (Excluded)']
    },
    CA: {
      highlight: 'CA Highlighted Route: Sintered Stone Counter Bars & Birch Architectural Shelving (30–45d Sea DDP with GST included).',
      rows: [
        ['Sintered Stone Narrow Coffee Bar', '60–140 cm', '30–45 cm', 'Open · CA Sea DDP Verified'],
        ['Matte Birch Architectural Shelf', '60–140 cm', '25–35 cm', 'Open · CA Sea DDP Verified']
      ],
      categories: [
        ['sintered-stone-bar', 'Sintered Stone Counter Bar (CA Open)'],
        ['birch-shelf', 'Matte Birch Architectural Shelf (CA Open)']
      ],
      blockedTitle: 'Automatic High-Tariff Interception Active (CA)',
      blockedCopy: 'Upholstered seating and structural steel/aluminum racks are automatically blocked on CA routes due to Canadian surtax & SIMA tariff schedules.',
      blockedItems: ['Upholstered Seating (Blocked)', 'Steel & Aluminum Racks (Blocked)']
    }
  };

  function detectMarket() {
    var p = String((global.location && global.location.pathname) || '').toLowerCase();
    var qs = new URLSearchParams((global.location && global.location.search) || '');
    var qm = (qs.get('market') || '').toLowerCase();
    if (qm === 'ca' || /^\/en-ca(\/|$)/.test(p)) return { code: 'CA', apiCode: 'ca', prefix: '/en-ca' };
    if (qm === 'uk' || qm === 'gb' || /^\/en-gb(\/|$)/.test(p)) return { code: 'UK', apiCode: 'gb', prefix: '/en-gb' };
    return { code: 'US', apiCode: 'us', prefix: /^\/en-us(\/|$)/.test(p) ? '/en-us' : '' };
  }

  function getEndpoint(key, suffix) {
    if (global.SpaceVanta && global.SpaceVanta.api && typeof global.SpaceVanta.api.url === 'function') {
      return global.SpaceVanta.api.url(key, suffix) || '';
    }
    var dna = document.querySelector('[data-sv-dna]');
    var base = dna ? (dna.getAttribute('data-endpoint-' + key) || '') : '';
    return base ? base.replace(/\/+$/, '') + suffix : '';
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

  function bootMto(root) {
    if (!root || root.getAttribute('data-sv-mto-ready') === '1') return;
    root.setAttribute('data-sv-mto-ready', '1');

    var market = detectMarket();
    var expressGrid = root.querySelector('[data-sv-mto-express-grid]');
    var mktBtns = Array.prototype.slice.call(root.querySelectorAll('[data-sv-mto-mkt]'));
    var activeMktEl = root.querySelector('[data-sv-mto-active-mkt]');
    var hlEl = root.querySelector('[data-sv-mto-tariff-highlight]');
    var tbodyEl = root.querySelector('[data-sv-mto-spec-tbody]');
    var catSelect = root.querySelector('[data-sv-mto-cat-select]');
    var blkTitle = root.querySelector('[data-sv-mto-blocked-title]');
    var blkCopy = root.querySelector('[data-sv-mto-blocked-copy]');
    var blkPills = root.querySelector('[data-sv-mto-blocked-pills]');
    var btn3d = root.querySelector('[data-sv-mto-3d-btn]');
    var status3d = root.querySelector('[data-sv-mto-3d-status]');
    var form = root.querySelector('[data-sv-mto-form]');
    var formFeedback = root.querySelector('[data-sv-mto-form-feedback]');
    var workerStrip = root.querySelector('[data-sv-mto-worker-strip]');
    var workerText = root.querySelector('[data-sv-mto-worker-text]');

    function renderExpressGallery() {
      if (!expressGrid) return;
      var cat = global.SpaceVanta && global.SpaceVanta.catalog;
      var mtoList = (cat && typeof cat.queryMto === 'function')
        ? cat.queryMto({ track: 'mto_express', market: market.apiCode })
        : [];
      if (!mtoList.length && cat && typeof cat.query === 'function') {
        mtoList = (cat.query({ eligible: true, pool: 'pool_5', market: market.apiCode }) || []).slice(0, 3);
      }

      var frag = document.createDocumentFragment();
      mtoList.slice(0, 3).forEach(function (item, idx) {
        var skuCode = item.sku || item.skuId || ('express-' + idx);
        var card = el('article', 'sv-mto-card', { 'data-sv-depth': 'L2', 'data-sv-mto-sku': skuCode });

        var media = el('div', 'sv-mto-card__media');
        var img = el('img', '', {
          src: cat ? cat.resolveCardImage({
            id: item.id || skuCode.toLowerCase(),
            skuId: skuCode,
            title: item.title,
            maker: item.originWorkshop || item.maker,
            pool: 'pool_5',
            formFactor: item.formFactor || 'tin_jar',
            primaryImageUrl: item.primaryImageUrl || item.image_url || ''
          }) : '',
          alt: item.title || 'Express custom specimen',
          width: '400',
          height: '300',
          loading: idx === 0 ? 'eager' : 'lazy',
          decoding: 'async'
        });
        media.appendChild(img);

        var body = el('div', 'sv-mto-card__body');
        var tag = el('span', 'sv-mto-tag');
        tag.textContent = EXPRESS_COPY_EYEBROWS[idx] || '48H EXPRESS STUDIO · MADE TO ORDER';

        var h3 = el('h3');
        h3.textContent = String(item.title || 'Express Custom Specimen').replace(/\bP[1-5]-\d{2}[A-Z]?\b/g, '').trim();

        var desc = el('p');
        desc.textContent = (item.originWorkshop || item.maker || 'Dongguan Express Studio') + ' · ' + (item.leadTimeLabel || '48h–7d calibrated craft, ready to co-ship inside your everyday box.');

        var fieldLabel = el('label', 'sv-mto-field');
        var spanLbl = el('span');
        var specInput;
        if (idx === 1) {
          spanLbl.textContent = 'Finish / Calibration Option';
          specInput = el('select', '', { 'data-sv-mto-spec': skuCode });
          [['natural-glaze', 'Natural Studio Finish'], ['monogram-lid', 'Laser Monogram Lid'], ['gift-sleeve', 'Minimalist Gift Sleeve']].forEach(function (opt) {
            var o = el('option', '', { value: opt[0] });
            o.textContent = opt[1];
            specInput.appendChild(o);
          });
        } else if (idx === 2) {
          spanLbl.textContent = 'Precision Cut Size';
          specInput = el('select', '', { 'data-sv-mto-spec': skuCode });
          [['30x14cm', '30cm × 14cm (Narrow Bar)'], ['45x18cm', '45cm × 18cm (Double Kettle)'], ['60x20cm', '60cm × 20cm (Full Corner)']].forEach(function (opt) {
            var o = el('option', '', { value: opt[0] });
            o.textContent = opt[1];
            specInput.appendChild(o);
          });
        } else {
          spanLbl.textContent = 'Laser Engraving Text (max 14 chars)';
          specInput = el('input', '', { type: 'text', maxlength: '14', value: 'SV · MORNING', 'data-sv-mto-spec': skuCode });
        }
        fieldLabel.appendChild(spanLbl);
        fieldLabel.appendChild(specInput);

        var foot = el('div', 'sv-mto-card__foot', { 'data-sv-zone': 'Z1' });
        var priceStrong = el('strong', '', { 'data-sv-price': '' });
        priceStrong.textContent = cat && typeof cat.formatLocalPrice === 'function'
          ? cat.formatLocalPrice({ skuId: skuCode, poolNumber: 5, priceMinor: item.priceMinor || (idx === 0 ? 3800 : idx === 1 ? 3200 : 2800) }, market.apiCode)
          : '$38.00';

        var cta = el('a', 'sv-mto-btn sv-mto-btn--primary sv-btn--solid', {
          'data-sv-btn': 'solid',
          href: market.prefix + '/pages/bundles?pool=pool_5&preset=' + encodeURIComponent(skuCode) + '&from=mto'
        });
        var ctaSpan = el('span');
        ctaSpan.textContent = 'Add to ';
        var br = el('span', 'notranslate', { translate: 'no' });
        br.textContent = 'Bundle';
        ctaSpan.appendChild(br);
        cta.appendChild(ctaSpan);

        specInput.addEventListener('input', function () {
          var v = encodeURIComponent(String(specInput.value || '').trim());
          cta.setAttribute('href', market.prefix + '/pages/bundles?pool=pool_5&preset=' + encodeURIComponent(skuCode) + (v ? '&engrave=' + v : '') + '&from=mto');
        });

        foot.appendChild(priceStrong);
        foot.appendChild(cta);
        body.appendChild(tag);
        body.appendChild(h3);
        body.appendChild(desc);
        body.appendChild(fieldLabel);
        body.appendChild(foot);
        card.appendChild(media);
        card.appendChild(body);
        frag.appendChild(card);
      });
      expressGrid.replaceChildren(frag);
    }

    function renderMarket(mktCode) {
      var mkt = TARIFF_RULES[mktCode] ? mktCode : 'US';
      var rule = TARIFF_RULES[mkt];
      mktBtns.forEach(function (b) {
        b.setAttribute('aria-selected', b.getAttribute('data-sv-mto-mkt') === mkt ? 'true' : 'false');
      });
      if (activeMktEl) activeMktEl.textContent = mkt;
      if (hlEl) hlEl.textContent = rule.highlight;
      if (tbodyEl) {
        var tbFrag = document.createDocumentFragment();
        rule.rows.forEach(function (row) {
          var tr = el('tr');
          row.forEach(function (cell) {
            var td = el('td');
            td.textContent = cell;
            tr.appendChild(td);
          });
          tbFrag.appendChild(tr);
        });
        tbodyEl.replaceChildren(tbFrag);
      }
      if (catSelect) {
        var cFrag = document.createDocumentFragment();
        rule.categories.forEach(function (c) {
          var o = el('option', '', { value: c[0] });
          o.textContent = c[1];
          cFrag.appendChild(o);
        });
        catSelect.replaceChildren(cFrag);
      }
      if (blkTitle) blkTitle.textContent = rule.blockedTitle;
      if (blkCopy) blkCopy.textContent = rule.blockedCopy;
      if (blkPills) {
        var pFrag = document.createDocumentFragment();
        rule.blockedItems.forEach(function (label) {
          var b = el('button', '', { type: 'button', disabled: '', 'data-sv-tariff-blocked': 'true' });
          b.textContent = label;
          pFrag.appendChild(b);
        });
        blkPills.replaceChildren(pFrag);
      }
    }

    mktBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        renderMarket(btn.getAttribute('data-sv-mto-mkt'));
      });
    });

    if (btn3d && status3d) {
      btn3d.addEventListener('click', function () {
        status3d.hidden = false;
        var hasDriver = Boolean(global.SpaceVanta && (global.SpaceVanta.driverHub || (global.SpaceVanta.models && global.SpaceVanta.models.mto)));
        status3d.textContent = hasDriver
          ? 'U1-mto-R1 Calibration Engine Ready — select an engraving or dimension preset on any Express piece below.'
          : 'Calibration Stage in calm 4000K studio preview mode — submit your specs below for 72h engineering verification.';
      });
    }

    if (form && formFeedback) {
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var fd = new FormData(form);
        var payload = {
          market: activeMktEl ? activeMktEl.textContent : market.code,
          category: String(fd.get('category') || ''),
          width_cm: Number(fd.get('width_cm') || 0),
          depth_cm: Number(fd.get('depth_cm') || 0),
          material: String(fd.get('material') || ''),
          contact: String(fd.get('contact') || '').trim()
        };
        var ep = getEndpoint('mto', '/mto/request');
        formFeedback.hidden = false;
        if (!ep) {
          formFeedback.textContent = 'Inquiry recorded locally ($0 charged). For immediate review, email customer_service_center@spacevanta.com with your specs.';
          return;
        }
        var ctl = typeof AbortController === 'function' ? new AbortController() : null;
        var timer = setTimeout(function () { if (ctl) ctl.abort(); }, TIMEOUT_MS);
        fetch(ep, {
          method: 'POST',
          credentials: 'omit',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          signal: ctl ? ctl.signal : undefined
        })
          .then(function (r) { clearTimeout(timer); if (!r.ok) throw new Error('HTTP'); return r.json(); })
          .then(function (d) {
            var code = (d && (d.requestCode || d.code)) ? (' (' + (d.requestCode || d.code) + ')') : '';
            formFeedback.textContent = 'Feasibility inquiry received' + code + ' — $0 charged today. Dongguan engineering reply within 72 hours.';
          })
          .catch(function () {
            clearTimeout(timer);
            formFeedback.textContent = 'Direct studio endpoint timed out — $0 charged. Email customer_service_center@spacevanta.com or WhatsApp +86 13377730863 to lock your 72h quote.';
          });
      });
    }

    // Optional read-only mto-status health check (3000ms abort silent fallback)
    var healthEp = getEndpoint('mto', '/health');
    if (healthEp && workerStrip && workerText) {
      var hCtl = typeof AbortController === 'function' ? new AbortController() : null;
      var hTimer = setTimeout(function () { if (hCtl) hCtl.abort(); }, TIMEOUT_MS);
      fetch(healthEp, { method: 'GET', credentials: 'omit', signal: hCtl ? hCtl.signal : undefined })
        .then(function (r) { clearTimeout(hTimer); if (!r.ok) throw new Error('HTTP'); return r.json(); })
        .then(function () {
          workerStrip.hidden = false;
          workerText.textContent = 'Dongguan Engineering Studio Connected · 72h Quote SLA Active';
        })
        .catch(function () { clearTimeout(hTimer); });
    }

    // Handle ?track=express|bespoke locator (L-HANDOFF-03)
    var qs = new URLSearchParams((global.location && global.location.search) || '');
    var trackTarget = (qs.get('track') || '').toLowerCase();
    if (trackTarget === 'bespoke') {
      var bEl = root.querySelector('#sv-mto-bespoke');
      if (bEl && typeof bEl.scrollIntoView === 'function') {
        setTimeout(function () { bEl.scrollIntoView({ behavior: 'auto', block: 'start' }); }, 60);
      }
    }

    renderMarket(market.code);
    var cat = global.SpaceVanta && global.SpaceVanta.catalog;
    if (cat && typeof cat.loadSeed === 'function') {
      cat.loadSeed().then(renderExpressGallery);
    } else {
      renderExpressGallery();
    }
  }

  function bootAll() {
    var nodes = document.querySelectorAll('.sv-mto');
    for (var i = 0; i < nodes.length; i++) bootMto(nodes[i]);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootAll);
  else bootAll();
})(typeof window !== 'undefined' ? window : globalThis);
