/* ============================================================================
 * Space Vanta Theme v2.0 — Stage 2 Slice 2: Collection v2 Controller (POOL-03)
 * Zero edits to 18 frozen Stage 1 bedrock files.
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

  var DEFAULT_ITEMS = [
    { sku_id: 'SV-P1-CHOCO', title: 'Single-Origin Dark Cacao Bites', pool_number: 1, fulfillment_type: 'regular', bundle_eligible: true, price_minor: 1600, dietary: ['nut_free', 'zero_added_sugar', 'plant_based'] },
    { sku_id: 'SV-P2-OOLONG', title: 'High-Mountain Oolong Loose Leaf', pool_number: 2, fulfillment_type: 'regular', bundle_eligible: true, price_minor: 1900, dietary: ['nut_free', 'zero_added_sugar', 'plant_based'] },
    { sku_id: 'SV-P3-SESAME', title: 'Stone-Ground Black Sesame Paste', pool_number: 3, fulfillment_type: 'regular', bundle_eligible: true, price_minor: 1800, dietary: ['caffeine_free', 'zero_added_sugar', 'plant_based'] },
    { sku_id: 'SV-P4-TUMBLER', title: 'Insulated Tabletop Tumbler', pool_number: 4, fulfillment_type: 'regular', bundle_eligible: true, price_minor: 2800, dietary: ['nut_free', 'caffeine_free', 'zero_added_sugar', 'plant_based'] },
    { sku_id: 'SV-P4-BOWL', title: 'Matte Oat Ceramic Tea Bowl', pool_number: 4, fulfillment_type: 'regular', bundle_eligible: true, price_minor: 3200, dietary: ['nut_free', 'caffeine_free', 'zero_added_sugar', 'plant_based'] },
    { sku_id: 'SV-P5-COASTER', title: 'Engraved Cedar Coaster Set', pool_number: 5, fulfillment_type: 'mto_express', bundle_eligible: true, price_minor: 2200, dietary: ['nut_free', 'caffeine_free', 'zero_added_sugar', 'plant_based'] }
  ];

  function bootCollectionTemplate() {
    var root = document.querySelector('[data-sv-template="collection-v2"]');
    if (!root) return;
    var d = global.SVDriver;
    var s = global.SVEcoStore;
    var rt = global.SVTemplateRuntime;
    if (!d || !s) return;

    document.documentElement.setAttribute('data-sv-r-level', 'Lv.3_LIGHT');
    if (rt) rt.initDesktopWaveAndCopySettle(root);

    if (global.innerWidth <= 959) {
      var seoFold = root.querySelector('.sv-seo-fold');
      if (seoFold) seoFold.removeAttribute('open');
    }

    s.registerSlice('collectionView', {
      pool: 'all',
      diet: '',
      items: DEFAULT_ITEMS
    }, function (prev, action) {
      if (action.type === 'SET_POOL') return Object.assign({}, prev, { pool: action.pool });
      if (action.type === 'TOGGLE_DIET') return Object.assign({}, prev, { diet: prev.diet === action.diet ? '' : action.diet });
      if (action.type === 'SET_ITEMS') return Object.assign({}, prev, { items: action.items });
      return prev;
    });

    var dialog = root.querySelector('[data-sv-col-dialog]');
    var dialogTitle = root.querySelector('[data-sv-col-dialog-title]');

    function render() {
      var slice = s.getSlice('collectionView') || { pool: 'all', diet: '', items: DEFAULT_ITEMS };
      var st = s.getState();
      var caLocked = st.market === 'en-ca' && st.ca_month1_gate;

      var caBanner = root.querySelector('[data-sv-col-ca-banner]');
      if (caBanner) caBanner.hidden = !caLocked;

      Array.prototype.forEach.call(root.querySelectorAll('[data-sv-col-pool]'), function (btn) {
        var p = btn.getAttribute('data-sv-col-pool');
        var blocked = caLocked && (p === '1' || p === '2' || p === '3');
        btn.disabled = blocked;
        btn.classList.toggle('is-active', p === slice.pool);
      });

      Array.prototype.forEach.call(root.querySelectorAll('[data-sv-col-diet]'), function (btn) {
        btn.classList.toggle('is-active', btn.getAttribute('data-sv-col-diet') === slice.diet);
      });

      var filtered = slice.items.filter(function (it) {
        if (caLocked && it.pool_number < 4) return false;
        if (slice.pool !== 'all' && String(it.pool_number) !== String(slice.pool)) return false;
        if (slice.diet && (!Array.isArray(it.dietary) || it.dietary.indexOf(slice.diet) === -1)) return false;
        return true;
      });

      var grid = root.querySelector('[data-sv-col-grid]');
      if (!grid) return;
      grid.innerHTML = '';

      filtered.forEach(function (it) {
        var card = document.createElement('article');
        card.className = 'sv-col-card';
        card.setAttribute('data-sv-col-sku', it.sku_id);

        var thumb = document.createElement('div');
        thumb.className = 'sv-col-card-thumb';
        thumb.textContent = '4000K Pure 2D Studio View';

        var meta = document.createElement('div');
        meta.className = 'sv-col-card-meta';
        var tag = document.createElement('span');
        tag.className = 'sv-fulfillment-tag';
        tag.setAttribute('data-sv-fulfillment-tag', it.fulfillment_type || 'regular');
        tag.textContent = it.fulfillment_type === 'mto_express' ? 'MTO · 7-Day' : 'Regular';
        var poolLbl = document.createElement('span');
        poolLbl.textContent = POOL_LABELS[it.pool_number] || 'Tabletop';
        meta.appendChild(tag);
        meta.appendChild(poolLbl);

        var h2 = document.createElement('h2');
        h2.textContent = it.title;

        var foot = document.createElement('div');
        foot.className = 'sv-col-card-foot';
        var price = document.createElement('strong');
        price.textContent = s.formatMoney(it.price_minor, st.market);

        var actions = document.createElement('div');
        actions.className = 'sv-col-card-actions';

        var inspectBtn = document.createElement('button');
        inspectBtn.type = 'button';
        inspectBtn.className = 'sv-col-inspect-btn';
        inspectBtn.textContent = '3D Inspect';
        inspectBtn.addEventListener('click', function () {
          if (dialogTitle) dialogTitle.textContent = it.title + ' · 3D Engraving Inspector';
          if (dialog && typeof dialog.showModal === 'function') dialog.showModal();
          else if (dialog) dialog.setAttribute('open', '');
        });

        var addBtn = document.createElement('button');
        addBtn.type = 'button';
        addBtn.className = 'sv-col-add-btn';
        addBtn.textContent = '+ Box';
        addBtn.addEventListener('click', function () {
          s.addSlot(it);
        });

        actions.appendChild(inspectBtn);
        actions.appendChild(addBtn);
        foot.appendChild(price);
        foot.appendChild(actions);

        card.appendChild(thumb);
        card.appendChild(meta);
        card.appendChild(h2);
        card.appendChild(foot);
        grid.appendChild(card);
      });
    }

    d.registerTemplate('collection-v2', {
      mount: function () {
        Array.prototype.forEach.call(root.querySelectorAll('[data-sv-col-pool]'), function (btn) {
          btn.addEventListener('click', function () {
            if (btn.disabled) return;
            s.dispatchSlice('collectionView', { type: 'SET_POOL', pool: btn.getAttribute('data-sv-col-pool') });
            render();
          });
        });
        Array.prototype.forEach.call(root.querySelectorAll('[data-sv-col-diet]'), function (btn) {
          btn.addEventListener('click', function () {
            s.dispatchSlice('collectionView', { type: 'TOGGLE_DIET', diet: btn.getAttribute('data-sv-col-diet') });
            render();
          });
        });
        var closeBtn = root.querySelector('[data-sv-col-dialog-close]');
        if (closeBtn && dialog) {
          closeBtn.addEventListener('click', function () {
            if (typeof dialog.close === 'function') dialog.close();
            else dialog.removeAttribute('open');
          });
        }

        render();
        if (rt) {
          rt.fetchCatalogV2(s.getState().market).then(function (res) {
            if (res && res.ok && res.data && Array.isArray(res.data.items) && res.data.items.length) {
              s.dispatchSlice('collectionView', { type: 'SET_ITEMS', items: res.data.items });
              render();
            }
          });
        }
      },
      onStoreUpdate: render
    });
  }

  if (document.readyState !== 'loading') bootCollectionTemplate();
  else document.addEventListener('DOMContentLoaded', bootCollectionTemplate);
})(window);
