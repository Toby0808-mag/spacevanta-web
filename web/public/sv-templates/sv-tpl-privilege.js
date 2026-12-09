/* ============================================================================
 * Space Vanta Theme v2.0 — Stage 2 Slice 2: Privilege v2 Controller (POOL-09)
 * Zero edits to 18 frozen Stage 1 bedrock files.
 * ============================================================================ */
(function (global) {
  'use strict';

  var pathname = (global.location && global.location.pathname) || '';
  if (/^(\/[a-z]{2,3}-[a-z]{2})?\/checkout(\/|$)/i.test(pathname)) return;

  var DEFAULT_SAMPLES = [
    { sample_id: 'SV-PRIV-01', title: 'Blue Rhapsody Ethiopian Gesha Coffee (25g)', notes: 'Floral stone-fruit roast, single pour-over pouch.', tag: 'Regular', image: 'https://img.myshopline.com/image/store/1781249818214/img-mw7fwhns-3b814138.png?w=2048&h=2048' },
    { sample_id: 'SV-PRIV-02', title: 'Aged Chenpi Coffee Dark Roast Sachet', notes: 'Clean citrus-peel dark roast aroma, zero added sugar.', tag: 'Regular', image: 'https://img.myshopline.com/image/store/1781249818214/img-mvyi9jtp-19bc292c.png?w=2048&h=2048' },
    { sample_id: 'SV-PRIV-03', title: 'Matcha Nut Crisps Tasting Pouch', notes: 'First-harvest matcha crisp sampler paired with your box.', tag: 'Regular', image: 'https://img.myshopline.com/image/store/1781249818214/img-mwdnrrsu-7112b88d.png?w=2048&h=2048' }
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

    var heroImg = root.querySelector('.sv-priv-visual img.sv-real-photo');
    if (heroImg && rt && typeof rt.apply4kResponsiveImage === 'function') {
      rt.apply4kResponsiveImage(heroImg, heroImg.getAttribute('src') || '/public/sv-copy/samples/scene-choco-4000k.webp', {
        role: 'hero',
        isLcp: true,
        fallbackSrc: '/public/sv-copy/samples/scene-choco-4000k.webp'
      });
    }

    var privSizes = '(max-width: 959px) 340px, (min-width: 2200px) 1280px, 400px';
    var lastSamplesSig = '';

    function render() {
      var slice = s.getSlice('privilegeView') || { samples: DEFAULT_SAMPLES, selectedSampleId: 'SV-PRIV-01' };
      var grid = root.querySelector('[data-sv-priv-grid]');
      var banner = root.querySelector('[data-sv-priv-selected]');
      if (!grid) return;

      var sig = slice.samples.map(function (x) { return x.sample_id; }).join('|');
      if (sig === lastSamplesSig && grid.children.length === slice.samples.length) {
        for (var i = 0; i < slice.samples.length; i++) {
          var sample = slice.samples[i];
          var cardEl = grid.children[i];
          var picked = sample.sample_id === slice.selectedSampleId;
          cardEl.classList.toggle('is-picked', picked);
          var pickBtn = cardEl.querySelector('[data-sv-priv-pick]');
          if (pickBtn) pickBtn.textContent = picked ? 'Selected for Box' : 'Pre-Select ($0.00)';
          if (picked && banner) {
            banner.textContent = 'Active $0.00 tasting slot: ' + sample.title + ' (synced to Bundle & Cart).';
          }
        }
        return;
      }
      lastSamplesSig = sig;

      var frag = document.createDocumentFragment();
      slice.samples.forEach(function (sample, idx) {
        var picked = sample.sample_id === slice.selectedSampleId;
        var card = document.createElement('article');
        card.className = 'sv-priv-sample-card' + (picked ? ' is-picked' : '');

        var thumb = document.createElement('div');
        thumb.className = 'sv-priv-sample-thumb';
        var img = document.createElement('img');
        img.className = 'sv-real-photo';
        var imgSrc = (rt && typeof rt.resolveItemImage === 'function' ? rt.resolveItemImage(sample) : '') || sample.image || (DEFAULT_SAMPLES[idx % DEFAULT_SAMPLES.length].image);
        img.alt = sample.title;
        if (rt && typeof rt.apply4kResponsiveImage === 'function') {
          rt.apply4kResponsiveImage(img, imgSrc, { role: 'grid-card', eager: idx < 3, sizes: privSizes, fallbackSrc: '/public/sv-copy/samples/scene-choco-4000k.webp' });
        } else {
          img.src = imgSrc;
          img.loading = idx < 3 ? 'eager' : 'lazy';
          img.decoding = 'async';
        }
        thumb.appendChild(img);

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
        });

        foot.appendChild(price);
        foot.appendChild(btn);
        card.appendChild(thumb);
        card.appendChild(h3);
        card.appendChild(desc);
        card.appendChild(foot);
        frag.appendChild(card);

        if (picked && banner) {
          banner.textContent = 'Active $0.00 tasting slot: ' + sample.title + ' (synced to Bundle & Cart).';
        }
      });
      grid.replaceChildren(frag);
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
