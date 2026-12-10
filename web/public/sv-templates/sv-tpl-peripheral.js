/* ============================================================================
 * Space Vanta Theme v2.0 — Stage 3 Final Closeout: Peripheral Pages Controller
 * Path: web/public/sv-templates/sv-tpl-peripheral.js
 * Covers POOL-10 (Lab Reports), POOL-11 (Trust/Policy), POOL-12 (About/Journal),
 * and POOL-13 (System: Search / Account / 404).
 * Zero edits to 18 frozen Stage 1 bedrock files; zero Checkout intrusion; 0% WebGL.
 * ============================================================================ */
(function (global) {
  'use strict';

  var pathname = (global.location && global.location.pathname) || '';
  if (/^(\/[a-z]{2,3}-[a-z]{2})?\/checkout(\/|$)/i.test(pathname)) return;

  var POOL_LABELS = {
    1: 'Coffee & Tea',
    2: 'Quick Breakfasts',
    3: 'Clean Snacks',
    4: 'Bar & Tabletop',
    5: 'Custom Gifts (7-Day)'
  };

  function bootLabReports(root, rt) {
    document.documentElement.setAttribute('data-sv-r-level', 'Lv.0_SILENT');
    var grid = root.querySelector('[data-sv-lab-grid]');
    var countEl = root.querySelector('[data-sv-lab-count]');
    var searchEl = root.querySelector('[data-sv-lab-search]');
    var drawer = root.querySelector('[data-sv-lab-drawer]');
    var drawerBatch = root.querySelector('[data-sv-lab-drawer-batch]');
    var drawerTitle = root.querySelector('[data-sv-lab-drawer-title]');
    var drawerStd = root.querySelector('[data-sv-lab-drawer-std]');
    var drawerMeta = root.querySelector('[data-sv-lab-drawer-meta]');
    var drawerClose = root.querySelector('[data-sv-lab-drawer-close]');
    if (!grid) return;

    var state = { items: [], pool: 'all', q: '' };
    var lastRenderSig = '';
    var pendingRaf = 0;

    function openDrawer(it) {
      if (!drawer) return;
      if (drawerBatch) drawerBatch.textContent = it.lab_batch_id || 'VERIFIED-BATCH';
      if (drawerTitle) drawerTitle.textContent = it.title || '';
      if (drawerStd) drawerStd.textContent = it.lab_standard || 'CNAS / PONY Food-Contact & Safety Batch Check';
      if (drawerMeta) {
        drawerMeta.textContent = 'Pool: ' + (POOL_LABELS[it.pool_number] || 'Curated') +
          ' · SKU ID: ' + (it.product_id || '') +
          ' · Dongguan Warehouse English Over-Label & Lot Archive Verified.';
      }
      drawer.hidden = false;
    }

    if (drawerClose && drawer) {
      drawerClose.addEventListener('click', function () { drawer.hidden = true; });
    }

    function render() {
      var q = state.q.trim().toLowerCase();
      var sig = state.pool + '|' + q + '|' + state.items.length;
      if (sig === lastRenderSig) return;
      lastRenderSig = sig;
      var list = state.items.filter(function (it) {
        if (state.pool !== 'all' && String(it.pool_number) !== state.pool) return false;
        if (q) {
          var hay = it._svSearchHay || ((it.title || '') + ' ' + (it.lab_batch_id || '') + ' ' + (it.lab_standard || '') + ' ' + (it.product_id || '')).toLowerCase();
          if (hay.indexOf(q) === -1) return false;
        }
        return true;
      });

      if (countEl) {
        countEl.textContent = 'Showing ' + list.length + ' of ' + state.items.length + ' verified CNAS / PONY batch records';
      }

      var frag = document.createDocumentFragment();
      list.forEach(function (it) {
        var row = document.createElement('article');
        row.className = 'sv-lab-row';
        row.setAttribute('data-sv-lab-batch-row', it.lab_batch_id || '');

        var top = document.createElement('div');
        top.className = 'sv-lab-row__top';
        var pill = document.createElement('span');
        pill.className = 'sv-lab-batch-pill';
        pill.textContent = it.lab_batch_id || 'CNAS-VERIFIED';
        var poolSpan = document.createElement('span');
        poolSpan.className = 'sv-lab-std';
        poolSpan.textContent = POOL_LABELS[it.pool_number] || 'Curated';
        top.appendChild(pill);
        top.appendChild(poolSpan);

        var h2 = document.createElement('h2');
        h2.textContent = it.title || '';

        var std = document.createElement('p');
        std.className = 'sv-lab-std';
        std.textContent = it.lab_standard || '';

        var foot = document.createElement('div');
        foot.className = 'sv-lab-row__foot';
        var skuSpan = document.createElement('span');
        skuSpan.className = 'sv-lab-std';
        skuSpan.textContent = 'CNAS / PONY Verified';
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'sv-lab-verify-btn';
        btn.textContent = 'Inspect Batch';
        btn.addEventListener('click', function () { openDrawer(it); });
        foot.appendChild(skuSpan);
        foot.appendChild(btn);

        row.appendChild(top);
        row.appendChild(h2);
        row.appendChild(std);
        row.appendChild(foot);
        frag.appendChild(row);
      });

      grid.replaceChildren(frag);
    }

    Array.prototype.forEach.call(root.querySelectorAll('[data-sv-lab-pool]'), function (btn) {
      btn.addEventListener('click', function () {
        state.pool = btn.getAttribute('data-sv-lab-pool') || 'all';
        Array.prototype.forEach.call(root.querySelectorAll('[data-sv-lab-pool]'), function (b) {
          b.classList.toggle('is-active', b === btn);
        });
        render();
      });
    });

    if (searchEl) {
      searchEl.addEventListener('input', function () {
        state.q = searchEl.value || '';
        if (pendingRaf) return;
        var sched = global.requestAnimationFrame || function (fn) { return setTimeout(fn, 16); };
        pendingRaf = sched(function () {
          pendingRaf = 0;
          render();
        });
      });
    }

    if (rt && typeof rt.fetchC03Metadata === 'function') {
      rt.fetchC03Metadata().then(function (data) {
        if (data && Array.isArray(data.items)) {
          data.items.forEach(function (it) {
            if (it) it._svSearchHay = ((it.title || '') + ' ' + (it.lab_batch_id || '') + ' ' + (it.lab_standard || '') + ' ' + (it.product_id || '')).toLowerCase();
          });
          state.items = data.items;
          render();
          var params = new URLSearchParams(global.location.search || '');
          var wantBatch = params.get('batch');
          if (wantBatch) {
            var hit = state.items.filter(function (x) { return x.lab_batch_id === wantBatch; })[0];
            if (hit) openDrawer(hit);
          }
        }
      });
    }
  }

  function bootSystemPage(root, rt, s) {
    document.documentElement.setAttribute('data-sv-r-level', 'Lv.1_FUNCTIONAL');
    var mode = root.getAttribute('data-sv-system-mode') || 'search';

    if (mode === 'search') {
      var grid = root.querySelector('[data-sv-sys-search-grid]');
      var input = root.querySelector('[data-sv-sys-search-input]');
      var countEl = root.querySelector('[data-sv-sys-search-count]');
      var state = { items: [], q: '', diet: '' };
      var searchRaf = 0;

      function renderSearch() {
        if (!grid) return;
        var st = s ? s.getState() : { market: 'en-us', ca_month1_gate: true };
        var caLocked = st.market === 'en-ca' && st.ca_month1_gate;
        var q = state.q.trim().toLowerCase();

        var list = state.items.filter(function (it) {
          if (caLocked && rt && typeof rt.isCaMonth1Allowed === 'function' && !rt.isCaMonth1Allowed(it)) return false;
          if (state.diet) {
            var tags = Array.isArray(it.dietary_tags) ? it.dietary_tags : [];
            if (tags.indexOf(state.diet) === -1) return false;
          }
          if (q) {
            var hay = ((it.title || '') + ' ' + (it.subtitle_sensory || '') + ' ' + (it.lab_batch_id || '')).toLowerCase();
            if (hay.indexOf(q) === -1) return false;
          }
          return true;
        });

        if (countEl) {
          countEl.textContent = list.length + ' curated items matched' + (caLocked ? ' (Canada Month-1 Non-Food Selection)' : '');
        }

        var frag = document.createDocumentFragment();
        list.slice(0, 12).forEach(function (it, idx) {
          var card = document.createElement('article');
          card.className = 'sv-sys-item';
          card.setAttribute('data-sv-sys-sku', it.product_id || '');

          var imgUrl = (rt && typeof rt.resolveItemImage === 'function' ? rt.resolveItemImage(it) : '') || it.clean_override_url || it.primary_image_url || it.image || '';
          if (imgUrl) {
            var thumb = document.createElement('div');
            thumb.className = 'sv-sys-thumb';
            var im = document.createElement('img');
            im.className = 'sv-real-photo';
            im.alt = it.title || '';
            var fb = (typeof global.__svResolveCdnAsset === 'function') ? global.__svResolveCdnAsset('sv-copy/samples/pool5-monogram-4000k.webp') : 'sv-copy/samples/pool5-monogram-4000k.webp';
            if (rt && typeof rt.apply4kResponsiveImage === 'function') {
              rt.apply4kResponsiveImage(im, imgUrl, { role: 'rail-thumb', eager: idx < 4, fallbackSrc: fb });
            } else {
              im.src = imgUrl;
              im.loading = idx < 4 ? 'eager' : 'lazy';
              im.decoding = 'async';
            }
            thumb.appendChild(im);
            card.appendChild(thumb);
          }

          var h3 = document.createElement('h3');
          h3.textContent = it.title || '';

          var p = document.createElement('p');
          p.textContent = it.subtitle_sensory || '';

          var meta = document.createElement('div');
          meta.className = 'sv-lab-row__foot';
          var poolSpan = document.createElement('span');
          poolSpan.textContent = POOL_LABELS[it.pool_number] || 'Curated';
          var link = document.createElement('a');
          link.className = 'sv-periph-link';
          link.href = '/pages/bundles';
          link.innerHTML = 'Open in <span translate="no" class="notranslate">Bundle</span>';
          meta.appendChild(poolSpan);
          meta.appendChild(link);

          card.appendChild(h3);
          card.appendChild(p);
          card.appendChild(meta);
          frag.appendChild(card);
        });
        grid.replaceChildren(frag);
      }

      if (input) {
        input.addEventListener('input', function () {
          state.q = input.value || '';
          if (searchRaf) return;
          var sched = global.requestAnimationFrame || function (fn) { return setTimeout(fn, 16); };
          searchRaf = sched(function () {
            searchRaf = 0;
            renderSearch();
          });
        });
      }

      Array.prototype.forEach.call(root.querySelectorAll('[data-sv-sys-diet]'), function (btn) {
        btn.addEventListener('click', function () {
          var dVal = btn.getAttribute('data-sv-sys-diet') || '';
          state.diet = state.diet === dVal ? '' : dVal;
          Array.prototype.forEach.call(root.querySelectorAll('[data-sv-sys-diet]'), function (b) {
            b.classList.toggle('is-active', b.getAttribute('data-sv-sys-diet') === state.diet);
          });
          renderSearch();
        });
      });

      if (rt && typeof rt.fetchC03Metadata === 'function') {
        rt.fetchC03Metadata().then(function (data) {
          if (data && Array.isArray(data.items)) {
            state.items = data.items;
            renderSearch();
          }
        });
      }
      if (s && typeof s.subscribe === 'function') s.subscribe(renderSearch);
    }

    if (mode === 'account') {
      var restockBtn = root.querySelector('[data-sv-account-restock]');
      var statusEl = root.querySelector('[data-sv-account-restock-status]');
      if (restockBtn) {
        restockBtn.addEventListener('click', function () {
          if (s && typeof s.addSlot === 'function') {
            s.addSlot({
              sku_id: '16076259261661764230551170',
              title: 'Organic Peruvian Specialty Coffee Beans',
              pool_number: 1,
              fulfillment_type: 'regular',
              bundle_eligible: true,
              price_minor: 2200
            });
          }
          if (statusEl) statusEl.textContent = '30-second restock queued into your active routine box.';
        });
      }
    }
  }

  function bootPeripheral() {
    var rt = global.SVTemplateRuntime;
    var s = global.SVEcoStore;

    var labRoot = document.querySelector('[data-sv-template="lab-reports-v2"]');
    if (labRoot) bootLabReports(labRoot, rt);

    var trustRoot = document.querySelector('[data-sv-template="trust-policy-v2"]');
    if (trustRoot) document.documentElement.setAttribute('data-sv-r-level', 'Lv.0_SILENT');

    var aboutRoot = document.querySelector('[data-sv-template="about-v2"]');
    if (aboutRoot) document.documentElement.setAttribute('data-sv-r-level', 'Lv.1_EDITORIAL_CALM');

    var journalRoot = document.querySelector('[data-sv-template="journal-v2"]');
    if (journalRoot) document.documentElement.setAttribute('data-sv-r-level', 'Lv.1_EDITORIAL_CALM');

    var sysRoot = document.querySelector('[data-sv-template="system-v2"]');
    if (sysRoot) bootSystemPage(sysRoot, rt, s);

    if (rt && typeof rt.apply4kResponsiveImage === 'function') {
      var periphRoot = labRoot || trustRoot || aboutRoot || journalRoot || sysRoot;
      if (periphRoot) {
        var journal4kSources = [
          'https://img.myshopline.com/image/store/1781249818214/img-mvz16ae6-c255ea73.png?w=2048&h=2048',
          'https://img.myshopline.com/image/store/1781249818214/01-main-25.jpg?w=2048&h=2048',
          'https://img.myshopline.com/image/store/1781249818214/img-mvz06zqu-aa8962cc.png?w=2048&h=2048'
        ];
        var jIdx = 0;
        Array.prototype.forEach.call(periphRoot.querySelectorAll('img'), function (img) {
          if (img.hasAttribute('data-sv-brand-img')) return;
          var isJournalMedia = !!(img.closest && img.closest('.sv-journal-card__media'));
          if (img.closest && img.closest('[data-sv-seo-shell="isolated"]') && !isJournalMedia) return;
          var rawSrc = img.getAttribute('src');
          if (!rawSrc) return;
          if (isJournalMedia) {
            var targetSrc = journal4kSources[jIdx] || rawSrc;
            rt.apply4kResponsiveImage(img, targetSrc, { role: 'grid-card', eager: jIdx === 0, sizes: '(max-width: 639px) calc(100vw - 64px), 280px', fallbackSrc: rawSrc });
            jIdx++;
          } else {
            rt.apply4kResponsiveImage(img, rawSrc, { role: 'grid-card', fallbackSrc: img.getAttribute('data-sv-fallback-src') || rawSrc });
          }
        });
      }
    }
  }

  if (document.readyState !== 'loading') bootPeripheral();
  else document.addEventListener('DOMContentLoaded', bootPeripheral);
})(window);
