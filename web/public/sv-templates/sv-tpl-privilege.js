/* ============================================================================
 * Space Vanta Theme v2.0 — Stage 2 Slice 2: Privilege v2 Controller (POOL-09)
 * Zero edits to 18 frozen Stage 1 bedrock files.
 * ============================================================================ */
(function (global) {
  'use strict';

  var pathname = (global.location && global.location.pathname) || '';
  if (/^(\/[a-z]{2,3}-[a-z]{2})?\/checkout(\/|$)/i.test(pathname)) return;

  var DEFAULT_SAMPLES = [
    { sample_id: 'SV-PRIV-01', title: 'Yunnan Honey-Process Micro-Lot (25g)', notes: 'Floral stone-fruit roast, single pour-over pouch.', tag: 'Regular' },
    { sample_id: 'SV-PRIV-02', title: 'Alishan High-Mountain Oolong Sachet', notes: 'Clean roasted orchid aroma, zero added sugar.', tag: 'Regular' },
    { sample_id: 'SV-PRIV-03', title: 'Stone-Milled Matcha Tasting Tin (15g)', notes: 'First-harvest Uji shade-grown cultivar.', tag: 'Regular' }
  ];

  function bootPrivilegeTemplate() {
    var root = document.querySelector('[data-sv-template="privilege-v2"]');
    if (!root) return;
    var d = global.SVDriver;
    var s = global.SVEcoStore;
    var rt = global.SVTemplateRuntime;
    if (!d || !s) return;

    document.documentElement.setAttribute('data-sv-r-level', 'Lv.5_PEAK');
    if (rt) rt.initDesktopWaveAndCopySettle(root);

    if (global.innerWidth <= 959) {
      var seoFold = root.querySelector('.sv-seo-fold');
      if (seoFold) seoFold.removeAttribute('open');
    }

    s.registerSlice('privilegeView', {
      samples: DEFAULT_SAMPLES,
      selectedSampleId: 'SV-PRIV-01'
    }, function (prev, action) {
      if (action.type === 'SET_SAMPLES') return Object.assign({}, prev, { samples: action.samples });
      if (action.type === 'PICK_SAMPLE') return Object.assign({}, prev, { selectedSampleId: action.sampleId });
      return prev;
    });

    function render() {
      var slice = s.getSlice('privilegeView') || { samples: DEFAULT_SAMPLES, selectedSampleId: 'SV-PRIV-01' };
      var grid = root.querySelector('[data-sv-priv-grid]');
      var banner = root.querySelector('[data-sv-priv-selected]');
      if (!grid) return;

      grid.innerHTML = '';
      slice.samples.forEach(function (sample) {
        var picked = sample.sample_id === slice.selectedSampleId;
        var card = document.createElement('article');
        card.className = 'sv-priv-sample-card' + (picked ? ' is-picked' : '');

        var thumb = document.createElement('div');
        thumb.className = 'sv-priv-sample-thumb';
        thumb.textContent = '4000K Seasonal Tasting Slot';

        var h3 = document.createElement('h3');
        h3.textContent = sample.title;

        var desc = document.createElement('p');
        desc.textContent = sample.notes;

        var foot = document.createElement('div');
        foot.className = 'sv-priv-sample-foot';
        foot.setAttribute('data-sv-z-zone', 'Z1');

        var price = document.createElement('strong');
        price.textContent = '$0.00';

        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'sv-priv-pick-btn';
        btn.setAttribute('data-sv-priv-pick', sample.sample_id);
        btn.textContent = picked ? 'Selected for Box' : 'Pre-Select ($0.00)';
        btn.addEventListener('click', function () {
          s.dispatchSlice('privilegeView', { type: 'PICK_SAMPLE', sampleId: sample.sample_id });
          try { global.localStorage.setItem('sv_privilege_sample', JSON.stringify(sample)); } catch (e) {}
          render();
        });

        foot.appendChild(price);
        foot.appendChild(btn);
        card.appendChild(thumb);
        card.appendChild(h3);
        card.appendChild(desc);
        card.appendChild(foot);
        grid.appendChild(card);

        if (picked && banner) {
          banner.textContent = 'Active $0.00 tasting slot: ' + sample.title + ' (synced to Bundle & Cart).';
        }
      });
    }

    d.registerTemplate('privilege-v2', {
      mount: function () {
        render();
        if (rt) {
          rt.fetchShippingV2();
          rt.fetchPrivilegeSamplesV2(s.getState().market).then(function (res) {
            if (res && res.ok && res.data && Array.isArray(res.data.samples) && res.data.samples.length) {
              s.dispatchSlice('privilegeView', { type: 'SET_SAMPLES', samples: res.data.samples });
              render();
            }
          });
        }
      },
      onStoreUpdate: render
    });
  }

  if (document.readyState !== 'loading') bootPrivilegeTemplate();
  else document.addEventListener('DOMContentLoaded', bootPrivilegeTemplate);
})(window);
