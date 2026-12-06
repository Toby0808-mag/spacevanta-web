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
    { product_id: '16076259261661764230551170', sku_id: '16076259261661764230551170', title: 'Organic Peruvian Specialty Coffee Beans', pool_number: 1, fulfillment_type: 'regular', bundle_eligible: true, freight_discount_eligible: true, price_minor: 2200, image: 'https://img.myshopline.com/image/store/1781249818214/img-mvxcclrd-0dbc5b9b.png?w=2048&h=2048', dietary: ['nut_free', 'zero_added_sugar', 'plant_based'] },
    { product_id: '16077709396489066329681170', sku_id: '16077709396489066329681170', title: 'Multi-Fruit Oat Clusters (Portion Packs)', pool_number: 2, fulfillment_type: 'regular', bundle_eligible: true, freight_discount_eligible: true, price_minor: 1800, image: 'https://img.myshopline.com/image/store/1781249818214/img-mvygoydz-8a22f03c.png?w=2048&h=2048', dietary: ['caffeine_free', 'plant_based'] },
    { product_id: '16077873110712459007351170', sku_id: '16077873110712459007351170', title: 'Matcha Nut Crisps', pool_number: 3, fulfillment_type: 'regular', bundle_eligible: true, freight_discount_eligible: true, price_minor: 1800, image: 'https://img.myshopline.com/image/store/1781249818214/img-mwdnrrsu-7112b88d.png?w=2048&h=2048', dietary: ['plant_based'] },
    { product_id: '16077605699530158264661170', sku_id: '16077605699530158264661170', title: 'Sea Salt & Black Pepper Grinder Set', pool_number: 4, fulfillment_type: 'regular', bundle_eligible: true, freight_discount_eligible: true, price_minor: 2600, image: 'https://img.myshopline.com/image/store/1781249818214/img-mvyqdf0f-bb4d901e.png?w=2048&h=2048', dietary: ['nut_free', 'caffeine_free', 'zero_added_sugar', 'plant_based'] },
    { product_id: '16077342851613744237041170', sku_id: '16077342851613744237041170', title: 'Manual Coffee Grinder — 40 Grind Settings', pool_number: 5, fulfillment_type: 'mto_express', bundle_eligible: true, freight_discount_eligible: true, price_minor: 4200, image: 'https://img.myshopline.com/image/store/1781249818214/img-mvz16ae6-c255ea73.png?w=2048&h=2048', dietary: ['nut_free', 'caffeine_free', 'zero_added_sugar', 'plant_based'] },
    { product_id: '16075695105851478577721170', sku_id: '16075695105851478577721170', title: 'Handmade Filled Chocolate Gift Box (16 pieces)', pool_number: 5, fulfillment_type: 'air_only', bundle_eligible: true, freight_discount_eligible: false, price_minor: 3400, image: 'https://img.myshopline.com/image/store/1781249818214/img-mvz06zqu-aa8962cc.png?w=2048&h=2048', dietary: ['caffeine_free'] }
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
        if (caLocked) {
          if (rt && typeof rt.isCaMonth1Allowed === 'function') {
            if (!rt.isCaMonth1Allowed(it)) return false;
          } else if (it.ca_month1_food_lock === true || it.pool_number < 4) {
            return false;
          }
        }
        if (slice.pool !== 'all' && String(it.pool_number) !== String(slice.pool)) return false;
        var tags = Array.isArray(it.dietary_tags) && it.dietary_tags.length ? it.dietary_tags : (Array.isArray(it.dietary) ? it.dietary : []);
        if (slice.diet && tags.indexOf(slice.diet) === -1) return false;
        return true;
      });

      var grid = root.querySelector('[data-sv-col-grid]');
      if (!grid) return;
      grid.innerHTML = '';

      filtered.forEach(function (it, idx) {
        var card = document.createElement('article');
        card.className = 'sv-col-card';
        card.setAttribute('data-sv-col-sku', it.sku_id || it.product_id || '');
        if (it.lab_batch_id) card.setAttribute('data-sv-lab-batch', it.lab_batch_id);
        if (it.model_id_v03) card.setAttribute('data-sv-model-id', it.model_id_v03);

        var thumb = document.createElement('div');
        thumb.className = 'sv-col-card-thumb';
        var img = document.createElement('img');
        img.className = 'sv-real-photo';
        img.src = (rt && typeof rt.resolveItemImage === 'function' ? rt.resolveItemImage(it) : '') || it.primary_image_url || it.image || (DEFAULT_ITEMS[idx % DEFAULT_ITEMS.length].image);
        img.alt = it.title;
        img.loading = 'lazy';
        thumb.appendChild(img);

        var meta = document.createElement('div');
        meta.className = 'sv-col-card-meta';
        var tag = (rt && typeof rt.renderFulfillmentBadge === 'function')
          ? rt.renderFulfillmentBadge(it.fulfillment_type || 'regular')
          : document.createElement('span');
        var poolLbl = document.createElement('span');
        poolLbl.textContent = POOL_LABELS[it.pool_number] || 'Tabletop';
        meta.appendChild(tag);
        meta.appendChild(poolLbl);

        var h2 = document.createElement('h2');
        h2.textContent = it.title;

        var sub = null;
        if (it.subtitle_sensory) {
          sub = document.createElement('p');
          sub.className = 'sv-col-card-sub';
          sub.textContent = it.subtitle_sensory;
        }

        var foot = document.createElement('div');
        foot.className = 'sv-col-card-foot';
        var price = document.createElement('strong');
        price.textContent = it.price_minor ? s.formatMoney(it.price_minor, st.market) : 'DDP';

        var actions = document.createElement('div');
        actions.className = 'sv-col-card-actions';

        var inspectBtn = document.createElement('button');
        inspectBtn.type = 'button';
        inspectBtn.className = 'sv-col-inspect-btn';
        inspectBtn.textContent = it.model_id_v03 ? '3D Inspect' : 'Quick View';
        inspectBtn.addEventListener('click', function () {
          if (dialogTitle) dialogTitle.textContent = it.title + (it.lab_batch_id ? (' · Batch ' + it.lab_batch_id) : ' · Inspector');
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
        if (sub) card.appendChild(sub);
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
          var c03Ready = typeof rt.fetchC03Metadata === 'function' ? rt.fetchC03Metadata() : Promise.resolve(null);
          Promise.all([c03Ready, rt.fetchCatalogV2(s.getState().market)]).then(function (pair) {
            var c03 = pair[0];
            var res = pair[1];
            if (res && res.ok && res.data && Array.isArray(res.data.items) && res.data.items.length) {
              var merged = res.data.items.map(function (it) {
                return typeof rt.mergeItemWithC03 === 'function' ? rt.mergeItemWithC03(it) : it;
              });
              s.dispatchSlice('collectionView', { type: 'SET_ITEMS', items: merged });
              render();
            } else if (c03 && Array.isArray(c03.items) && c03.items.length) {
              var c03Items = c03.items.map(function (it) {
                return typeof rt.mergeItemWithC03 === 'function' ? rt.mergeItemWithC03(it) : it;
              });
              s.dispatchSlice('collectionView', { type: 'SET_ITEMS', items: c03Items });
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
