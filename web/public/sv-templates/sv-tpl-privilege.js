/* ============================================================================
 * Space Vanta Theme v2.0 — Stage 4-B: Privilege v2 Hub Controller (POOL-09)
 * S1–S3 Source Mechanisms (promotion-r200-privilege-v2), Dual-State (active=0/1),
 * Option A Companion Sync, /en-ca/ Non-Food Lock & 3000ms Fail-Open.
 * Zero edits to 18 frozen Stage 1 bedrock files.
 * ============================================================================ */
(function (global) {
  'use strict';

  var pathname = (global.location && global.location.pathname) || '';
  if (/^(\/[a-z]{2,3}-[a-z]{2})?\/checkout(\/|$)/i.test(pathname)) return;

  var CA_NONFOOD_HERO_SRC = 'https://img.myshopline.com/image/store/1781249818214/01-main-17.jpg?w=2048&h=2048';
  var CA_NONFOOD_FALLBACK = '/public/sv-copy/samples/pool4-tabletop-4000k.webp';
  var GLOBAL_HERO_FALLBACK = '/public/sv-copy/samples/scene-choco-4000k.webp';

  function wrapBrandTerms(text) {
    var safe = String(text || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
    return safe.replace(/\b(Space Vanta|SpaceVanta|Routine Saving|Lab-Verified|Privilege|Bundle|Season|Scene|MTO)\b/g, '<span translate="no" class="notranslate">$1</span>');
  }

  function routeHref(routeMarket, subPath) {
    var clean = String(subPath || '/pages/bundles');
    if (routeMarket === 'en-gb' || routeMarket === 'en-ca') return '/' + routeMarket + clean;
    return clean;
  }

  function getActivePaidSlots(s, rt) {
    var st = s && typeof s.getState === 'function' ? s.getState() : null;
    if (!st) return [];
    var ab = typeof s.getActiveBox === 'function' ? s.getActiveBox() : null;
    var box = ab || (st.boxes && st.boxes.filter(function (b) { return b && b.box_id === st.active_box_id; })[0]) || (st.boxes && st.boxes[0]);
    var rawSlots = (box && Array.isArray(box.slots)) ? box.slots : [];
    return rawSlots.filter(function (it) {
      if (!it) return false;
      if (rt && typeof rt.isCompanionItem === 'function' && rt.isCompanionItem(it)) return false;
      return it.isPrivilegeCompanion !== true && it.is_privilege_companion !== true;
    });
  }

  function countPaidUnits(slots) {
    return (Array.isArray(slots) ? slots : []).reduce(function (sum, it) {
      return sum + Math.max(1, Number((it && (it.qty || it.quantity)) || 1));
    }, 0);
  }

  function toApiBoxItems(slots, rt) {
    return (Array.isArray(slots) ? slots : []).map(function (it) {
      var pid = String((it && (it.product_id || it.sku_id || it.skuId)) || '').trim();
      var vid = String((it && (it.variant_id || it.variantId)) || '').trim();
      if (!/^\d{26}$/.test(pid)) return null;
      var line = {
        product_id: pid,
        quantity: Math.max(1, Number((it && (it.qty || it.quantity)) || 1)),
        price: Math.max(0, Number((it && (it.price_minor !== undefined ? it.price_minor : it.price)) || 0)),
        bundle_eligible: it.bundle_eligible !== false
      };
      if (/^\d{5,40}$/.test(vid)) line.variant_id = vid;
      if (rt && typeof rt.enrichSlotWithLiveMeta === 'function') {
        var en = rt.enrichSlotWithLiveMeta(it);
        if (en && en.grams) line.grams = Number(en.grams);
      }
      return line;
    }).filter(Boolean);
  }

  function makeCalibrationCard(opts) {
    var card = document.createElement('article');
    card.className = 'sv-priv-calibration-card';
    card.setAttribute('data-sv-priv-calibration', opts.mechanism);

    var head = document.createElement('div');
    head.className = 'sv-priv-calibration-head';
    var tag = document.createElement('span');
    tag.className = 'sv-priv-calibration-tag';
    tag.textContent = 'Batch Calibration · Next Market Lot in Preparation';
    var tier = document.createElement('span');
    tier.className = 'sv-priv-rule-note';
    tier.textContent = opts.tierBadge;
    head.appendChild(tag);
    head.appendChild(tier);

    var h3 = document.createElement('h3');
    h3.innerHTML = wrapBrandTerms(opts.title);

    var desc = document.createElement('p');
    desc.innerHTML = wrapBrandTerms(opts.description);

    var foot = document.createElement('div');
    foot.className = 'sv-priv-mech-foot';
    var rule = document.createElement('span');
    rule.className = 'sv-priv-rule-note';
    rule.innerHTML = wrapBrandTerms(opts.ruleNote);
    var cta = document.createElement('a');
    cta.className = 'sv-priv-link-btn';
    cta.href = opts.ctaHref;
    cta.innerHTML = wrapBrandTerms(opts.ctaLabel);
    foot.appendChild(rule);
    foot.appendChild(cta);

    card.appendChild(head);
    card.appendChild(h3);
    card.appendChild(desc);
    card.appendChild(foot);
    return card;
  }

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
      loaded: false,
      failOpen: false,
      hub: null,
      samples: [],
      drops: [],
      blueprints: [],
      entitlement: {
        tier_code: 'FREE_GUEST',
        paid_privilege_enabled: false,
        extra_companion_slots: 0,
        priority_window_hours: 0,
        freight_subsidy_cap_minor: 0
      },
      caNonFoodOnly: (s.getState().market === 'en-ca'),
      selectedSampleId: '',
      s1Feedback: '',
      s2Feedback: '',
      s3Feedback: '',
      unlockedDropReceipt: null,
      freightEval: null
    }, function (prev, action) {
      if (!action || !action.type) return prev;
      if (action.type === 'HYDRATE_LIVE') {
        return Object.assign({}, prev, {
          loaded: true,
          failOpen: !!action.failOpen,
          hub: action.hub || prev.hub,
          samples: Array.isArray(action.samples) ? action.samples : [],
          drops: Array.isArray(action.drops) ? action.drops : [],
          blueprints: Array.isArray(action.blueprints) ? action.blueprints : [],
          entitlement: action.entitlement || prev.entitlement,
          caNonFoodOnly: action.caNonFoodOnly !== undefined ? !!action.caNonFoodOnly : prev.caNonFoodOnly,
          selectedSampleId: action.selectedSampleId !== undefined ? action.selectedSampleId : prev.selectedSampleId
        });
      }
      if (action.type === 'SET_SELECTED_SAMPLE') return Object.assign({}, prev, { selectedSampleId: action.sampleId || '', s1Feedback: action.feedback !== undefined ? action.feedback : prev.s1Feedback });
      if (action.type === 'SET_S1_FEEDBACK') return Object.assign({}, prev, { s1Feedback: action.feedback || '' });
      if (action.type === 'SET_S2_RECEIPT') return Object.assign({}, prev, { unlockedDropReceipt: action.receipt || null, s2Feedback: action.feedback || '' });
      if (action.type === 'SET_S3_FREIGHT') return Object.assign({}, prev, { freightEval: action.freightEval || null, s3Feedback: action.feedback || '' });
      return prev;
    });

    function syncHeroVisualForMarket(rtApi, isCa) {
      var heroImg = root.querySelector('.sv-priv-visual img.sv-real-photo');
      if (!heroImg) return;
      var targetSrc = isCa ? CA_NONFOOD_HERO_SRC : (heroImg.getAttribute('data-sv-global-src') || heroImg.getAttribute('src') || GLOBAL_HERO_FALLBACK);
      if (!heroImg.getAttribute('data-sv-global-src') && !isCa) {
        heroImg.setAttribute('data-sv-global-src', targetSrc);
      }
      var fb = isCa ? CA_NONFOOD_FALLBACK : GLOBAL_HERO_FALLBACK;
      if (isCa) {
        heroImg.alt = 'Curated Bar and Tabletop Hardware Showcase';
      }
      if (rtApi && typeof rtApi.apply4kResponsiveImage === 'function') {
        rtApi.apply4kResponsiveImage(heroImg, targetSrc, {
          role: 'hero',
          isLcp: true,
          fallbackSrc: fb
        });
      } else {
        heroImg.src = targetSrc;
      }
    }

    var rtReady = rt && typeof rt.ensureCommerceReady === 'function' ? rt.ensureCommerceReady() : Promise.resolve(rt);
    var privSizes = '(max-width: 959px) 340px, (min-width: 2200px) 1280px, 400px';

    function renderEntitlementBar(rtApi, slice, mctx, isCa) {
      var bar = root.querySelector('[data-sv-priv-entitlement-bar]');
      if (!bar) return;
      var ent = slice.entitlement || {};
      var tierCode = String(ent.tier_code || 'FREE_GUEST');
      var paidSlots = getActivePaidSlots(s, rtApi);
      var paidCount = countPaidUnits(paidSlots);
      var ruleCopy = isCa
        ? 'Option A: 3 / 4 / 6 paid bar & tabletop pieces unlock 5% / 8% / 10% Routine Saving alongside $0.00 S1 Companion (excluded from paid tier count & 4/5/6 sea threshold; non-food hardware only).'
        : 'Option A: 3 / 4 / 6 paid pieces unlock 5% / 8% / 10% Routine Saving alongside $0.00 S1 Companion (excluded from paid tier count & 4/5/6 sea threshold; matching shipping lane required).';
      bar.innerHTML = '' +
        '<div class="sv-priv-entitlement-meta">' +
          '<span class="sv-priv-tier-pill" data-sv-priv-tier="' + tierCode.replace(/"/g, '') + '">' + tierCode.replace(/[<>&"]/g, '') + '</span>' +
          '<strong>' + mctx.country + ' · ' + mctx.currency + '</strong>' +
          '<span>Active Box Paid Count: ' + paidCount + '/6</span>' +
        '</div>' +
        '<span class="sv-priv-rule-note">' + wrapBrandTerms(ruleCopy) + '</span>';
    }

    function renderS1Section(rtApi, slice, mctx, isCa) {
      var grid = root.querySelector('[data-sv-priv-grid]');
      var banner = root.querySelector('[data-sv-priv-selected]');
      var statusEl = root.querySelector('[data-sv-priv-s1-status]');
      if (!grid) return;

      var activeClaim = rtApi && typeof rtApi.readPrivilegeS1Claim === 'function' ? rtApi.readPrivilegeS1Claim(mctx.routeMarket) : null;
      var samples = Array.isArray(slice.samples) ? slice.samples : [];
      var zeroMoney = s.formatMoney(0, mctx.routeMarket);

      if (statusEl) {
        var msg = slice.s1Feedback || (activeClaim ? ('S1 Companion Pre-Selected (' + activeClaim.status + '): ' + ((activeClaim.sample && activeClaim.sample.title) || activeClaim.sample_id) + (activeClaim.needed_count > 0 ? (' · Add ' + activeClaim.needed_count + ' more paid piece(s) in Bundle Studio') : ' · Ready for Option A alongside Routine Saving')) : '');
        if (msg) {
          statusEl.hidden = false;
          statusEl.innerHTML = '';
          var span = document.createElement('span');
          span.innerHTML = wrapBrandTerms(msg);
          var acts = document.createElement('div');
          acts.className = 'sv-priv-status-actions';
          var bLink = document.createElement('a');
          bLink.className = 'sv-priv-link-btn';
          bLink.href = routeHref(mctx.routeMarket, '/pages/bundles');
          bLink.innerHTML = wrapBrandTerms('Open Bundle Studio');
          var cLink = document.createElement('a');
          cLink.className = 'sv-priv-link-btn sv-priv-link-btn--ghost';
          cLink.href = routeHref(mctx.routeMarket, '/cart');
          cLink.textContent = 'Review in Cart 4B';
          acts.appendChild(bLink);
          acts.appendChild(cLink);
          statusEl.appendChild(span);
          statusEl.appendChild(acts);
        } else {
          statusEl.hidden = true;
        }
      }

      if (!samples.length) {
        if (banner) {
          banner.innerHTML = wrapBrandTerms(isCa
            ? 'S1 Companion Slot calibrates curated bar & tabletop hardware lots (' + zeroMoney + ') alongside 5% / 8% / 10% Routine Saving.'
            : 'S1 Companion Slot calibrates curated micro-lots (' + zeroMoney + ') alongside 5% / 8% / 10% Routine Saving.');
        }
        grid.replaceChildren(makeCalibrationCard({
          mechanism: 's1',
          tierBadge: mctx.country + ' · ' + mctx.currency + ' · ' + String(slice.entitlement.tier_code || 'FREE_GUEST'),
          title: isCa ? 'S1 Box-Bound Companion Slot (Hardware Lot Calibrating)' : 'S1 Box-Bound Companion Slot (Lot Calibrating)',
          description: isCa
            ? 'When active market hardware lots open, 3 / 4 / 6 paid Bundle pieces unlock one ' + zeroMoney + ' bar or tabletop companion alongside 5% / 8% / 10% Routine Saving. The ' + zeroMoney + ' companion never inflates paid tier counts or 4/5/6 sea consolidation thresholds.'
            : 'When active market lots open, 3 / 4 / 6 paid Bundle pieces unlock one ' + zeroMoney + ' companion pouch alongside 5% / 8% / 10% Routine Saving. The ' + zeroMoney + ' companion never inflates paid tier counts or 4/5/6 sea consolidation thresholds, and stays matched to your parcel lane.',
          ruleNote: 'Option A · 0 Subscription · Lane-Matched Consolidation',
          ctaHref: routeHref(mctx.routeMarket, '/pages/bundles'),
          ctaLabel: 'Build Your Routine Bundle'
        }));
        return;
      }

      if (banner) {
        var pickedSample = samples.filter(function (x) { return x.sample_id === (slice.selectedSampleId || (activeClaim && activeClaim.sample_id)); })[0] || samples[0];
        banner.innerHTML = wrapBrandTerms('Active ' + zeroMoney + ' S1 companion wall (' + samples.length + ' available): ' + (pickedSample ? pickedSample.title : '') + ' · Option A syncs with Bundle Studio & Cart.');
      }

      var frag = document.createDocumentFragment();
      samples.forEach(function (sample, idx) {
        if (isCa && (sample.is_food === true || sample.ca_month1_food_lock === true)) return;
        var picked = (activeClaim && activeClaim.sample_id === sample.sample_id) || slice.selectedSampleId === sample.sample_id;
        var card = document.createElement('article');
        card.className = 'sv-priv-sample-card' + (picked ? ' is-picked' : '');
        card.setAttribute('data-sv-priv-sample-id', sample.sample_id);
        if (sample.ext_json !== undefined) {
          try { card.setAttribute('data-sv-ext-json', typeof sample.ext_json === 'string' ? sample.ext_json : JSON.stringify(sample.ext_json)); } catch (e) {}
        }

        var thumb = document.createElement('div');
        thumb.className = 'sv-priv-sample-thumb';
        var img = document.createElement('img');
        img.className = 'sv-real-photo';
        var fallbackImg = isCa ? CA_NONFOOD_FALLBACK : GLOBAL_HERO_FALLBACK;
        var imgSrc = sample.image || (rtApi && typeof rtApi.resolveItemImage === 'function' ? rtApi.resolveItemImage(sample) : '') || fallbackImg;
        img.alt = sample.title || 'Privilege Companion Sample';
        if (rtApi && typeof rtApi.apply4kResponsiveImage === 'function') {
          rtApi.apply4kResponsiveImage(img, imgSrc, { role: 'grid-card', eager: idx < 3, sizes: privSizes, fallbackSrc: fallbackImg });
        } else {
          img.src = imgSrc;
          img.loading = idx < 3 ? 'eager' : 'lazy';
          img.decoding = 'async';
        }
        thumb.appendChild(img);

        var h3 = document.createElement('h3');
        h3.textContent = sample.title;

        var desc = document.createElement('p');
        var laneLabel = sample.requiredMethod === 'air' || sample.effective_shipping_class === 'air_only' || sample.effective_shipping_class === 'air_mto' ? 'Air DDP Only' : 'Sea / Air Compatible';
        var minBox = Number(sample.min_box_count || 3);
        desc.textContent = (sample.notes || ('Requires ' + minBox + '+ paid box pieces.')) + ' · ' + laneLabel + ' · Min ' + minBox + ' paid pcs';

        var foot = document.createElement('div');
        foot.className = 'sv-priv-sample-foot';
        foot.setAttribute('data-sv-z-zone', 'Z1');

        var price = document.createElement('strong');
        price.textContent = zeroMoney;

        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'sv-priv-pick-btn';
        btn.setAttribute('data-sv-priv-pick', sample.sample_id);
        btn.textContent = picked ? ('Selected (' + zeroMoney + ')') : ('Pre-Select (' + zeroMoney + ')');
        btn.addEventListener('click', function () {
          var paidSlots = getActivePaidSlots(s, rtApi);
          var paidCount = countPaidUnits(paidSlots);
          var lane = (sample.requiredMethod === 'air' || sample.effective_shipping_class === 'air_only') ? 'air' : 'sea';
          btn.disabled = true;
          btn.textContent = 'Syncing...';
          var idem = 'svpriv_' + mctx.workerMarket + '_' + sample.sample_id + '_' + Date.now();
          var req = rtApi && typeof rtApi.postPrivilegePreselect === 'function'
            ? rtApi.postPrivilegePreselect({
                market: mctx.workerMarket,
                country: mctx.country,
                currency: mctx.currency,
                sample_id: sample.sample_id,
                box_eligible_count: paidCount,
                box_shipping_lane: lane,
                idempotency_key: idem
              })
            : Promise.resolve({ ok: false, reason: 'UNLINKED' });
          req.then(function (res) {
            btn.disabled = false;
            if (res && res.ok && res.data && res.data.ok) {
              if (typeof rtApi.writePrivilegeS1Claim === 'function') {
                rtApi.writePrivilegeS1Claim(mctx.routeMarket, Object.assign({}, res.data, {
                  sample: sample,
                  ext_json: sample.ext_json
                }));
              }
              var fbText = res.data.status === 'locked_ready'
                ? ('Locked S1 Companion: ' + sample.title + ' (' + zeroMoney + ') alongside Routine Saving.')
                : ('Pre-selected S1 Companion: ' + sample.title + '. Add ' + res.data.needed_count + ' more paid piece(s) in Bundle Studio to lock.');
              s.dispatchSlice('privilegeView', { type: 'SET_SELECTED_SAMPLE', sampleId: sample.sample_id, feedback: fbText });
            } else {
              var errCode = (res && res.data && res.data.code) || (res && res.reason) || 'PRESELECT_UNAVAILABLE';
              s.dispatchSlice('privilegeView', {
                type: 'SET_S1_FEEDBACK',
                feedback: errCode === 'COMPANION_LANE_INCOMPATIBLE'
                  ? 'Selected companion requires Air DDP lane; choose a Sea-compatible companion or switch parcel lane in Cart.'
                  : 'S1 pre-selection paused gracefully (' + errCode + '). Your Bundle checkout remains unaffected.'
              });
            }
          });
        });

        foot.appendChild(price);
        foot.appendChild(btn);
        card.appendChild(thumb);
        card.appendChild(h3);
        card.appendChild(desc);
        card.appendChild(foot);
        frag.appendChild(card);
      });
      grid.replaceChildren(frag);
    }

    function renderS2Section(rtApi, slice, mctx, isCa) {
      var grid = root.querySelector('[data-sv-priv-s2-grid]');
      var statusEl = root.querySelector('[data-sv-priv-s2-status]');
      if (!grid) return;

      if (statusEl) {
        if (slice.s2Feedback) {
          statusEl.hidden = false;
          statusEl.innerHTML = '';
          var sp = document.createElement('span');
          sp.innerHTML = wrapBrandTerms(slice.s2Feedback);
          statusEl.appendChild(sp);
          if (slice.unlockedDropReceipt && slice.unlockedDropReceipt.cart_item) {
            var actBtn = document.createElement('a');
            actBtn.className = 'sv-priv-link-btn';
            actBtn.href = routeHref(mctx.routeMarket, '/cart');
            actBtn.textContent = 'View Added Drop in Cart 4B';
            statusEl.appendChild(actBtn);
          }
        } else {
          statusEl.hidden = true;
        }
      }

      var drops = Array.isArray(slice.drops) ? slice.drops : [];
      if (!drops.length) {
        grid.replaceChildren(makeCalibrationCard({
          mechanism: 's2',
          tierBadge: 'Priority Window · ' + Number(slice.entitlement.priority_window_hours || 0) + 'h',
          title: isCa ? 'S2 Micro-Lot Tabletop Releases (Batch Calibrating)' : 'S2 Micro-Lot First Access (Batch Calibrating)',
          description: isCa
            ? 'Small-batch stoneware and precision barware editions open here first. Unlock deterministically with a verified 6-piece Routine Bundle or an authorized release pass code.'
            : 'Small-batch micro-lot releases and stoneware editions open here first. Unlock deterministically with a verified 6-piece Routine Bundle or an authorized release pass code.',
          ruleNote: 'Zero Lotteries · Deterministic Access Verification',
          ctaHref: routeHref(mctx.routeMarket, '/pages/bundles'),
          ctaLabel: 'Assemble 6-Piece Box'
        }));
        return;
      }

      var frag = document.createDocumentFragment();
      drops.forEach(function (dropItem) {
        if (isCa && (dropItem.is_food === true || dropItem.ca_month1_food_lock === true)) return;
        var card = document.createElement('article');
        card.className = 'sv-priv-mech-card';
        card.setAttribute('data-sv-priv-drop-id', dropItem.drop_id);
        if (dropItem.ext_json !== undefined) {
          try { card.setAttribute('data-sv-ext-json', typeof dropItem.ext_json === 'string' ? dropItem.ext_json : JSON.stringify(dropItem.ext_json)); } catch (e) {}
        }

        var tag = document.createElement('span');
        tag.className = 'sv-priv-calibration-tag';
        tag.textContent = (dropItem.tag || 'First Access') + ' · ' + Number(slice.entitlement.priority_window_hours || 24) + 'h Window';

        var h3 = document.createElement('h3');
        h3.textContent = dropItem.title;

        var p = document.createElement('p');
        p.textContent = (dropItem.notes || 'Micro-lot allocation.') + ' · ' + s.formatMoney(dropItem.price_minor || 0, mctx.routeMarket);

        var codeRow = document.createElement('div');
        codeRow.className = 'sv-priv-code-row';
        var codeInput = document.createElement('input');
        codeInput.type = 'text';
        codeInput.className = 'sv-priv-code-input';
        codeInput.placeholder = 'Optional Access Pass Code';
        codeInput.setAttribute('aria-label', 'Optional Access Pass Code for ' + dropItem.title);

        var unlockBtn = document.createElement('button');
        unlockBtn.type = 'button';
        unlockBtn.className = 'sv-priv-action-btn';
        unlockBtn.setAttribute('data-sv-priv-unlock', dropItem.drop_id);
        unlockBtn.textContent = 'Unlock First Access';
        unlockBtn.addEventListener('click', function () {
          var paidSlots = getActivePaidSlots(s, rtApi);
          var payload = {
            market: mctx.workerMarket,
            country: mctx.country,
            currency: mctx.currency,
            drop_id: dropItem.drop_id,
            box_items: toApiBoxItems(paidSlots, rtApi)
          };
          var codeVal = String(codeInput.value || '').trim();
          if (codeVal) payload.access_code = codeVal;
          unlockBtn.disabled = true;
          unlockBtn.textContent = 'Verifying...';
          rtApi.postPrivilegeUnlockAccess(payload).then(function (res) {
            unlockBtn.disabled = false;
            unlockBtn.textContent = 'Unlock First Access';
            if (res && res.ok && res.data && res.data.ok) {
              var ci = res.data.cart_item || {};
              s.addSlot({
                product_id: ci.product_id || dropItem.product_id,
                sku_id: ci.product_id || dropItem.product_id,
                variant_id: ci.variant_id || dropItem.variant_id,
                title: dropItem.title,
                price_minor: Number(ci.price !== undefined ? ci.price : (dropItem.price_minor || 0)),
                grams: Number(ci.grams || dropItem.grams || 300),
                currency: mctx.currency,
                fulfillment_type: dropItem.fulfillment_type || 'regular',
                bundle_eligible: ci.bundle_eligible !== false,
                image: dropItem.image || ''
              });
              s.dispatchSlice('privilegeView', {
                type: 'SET_S2_RECEIPT',
                receipt: res.data,
                feedback: 'First Access Unlocked (' + res.data.channel + ', ' + res.data.expires_in + 's grant): ' + dropItem.title + ' added to Active Box.'
              });
            } else {
              var errCode = (res && res.data && res.data.code) || (res && res.reason) || 'ACCESS_REQUIREMENT_NOT_MET';
              s.dispatchSlice('privilegeView', {
                type: 'SET_S2_RECEIPT',
                receipt: null,
                feedback: errCode === 'ACCESS_REQUIREMENT_NOT_MET'
                  ? 'Unlock requires a verified 6-piece paid Bundle or valid release pass code.'
                  : 'First-access check paused (' + errCode + ').'
              });
            }
          });
        });

        codeRow.appendChild(codeInput);
        codeRow.appendChild(unlockBtn);
        card.appendChild(tag);
        card.appendChild(h3);
        card.appendChild(p);
        card.appendChild(codeRow);
        frag.appendChild(card);
      });
      grid.replaceChildren(frag);
    }

    function renderS3Section(rtApi, slice, mctx, isCa) {
      var grid = root.querySelector('[data-sv-priv-s3-grid]');
      var resultEl = root.querySelector('[data-sv-priv-s3-freight-result]');
      if (!grid) return;

      if (resultEl) {
        if (slice.s3Feedback) {
          resultEl.hidden = false;
          resultEl.innerHTML = '';
          var sp = document.createElement('span');
          sp.innerHTML = wrapBrandTerms(slice.s3Feedback);
          resultEl.appendChild(sp);
          if (slice.freightEval) {
            var cLink = document.createElement('a');
            cLink.className = 'sv-priv-link-btn sv-priv-link-btn--ghost';
            cLink.href = routeHref(mctx.routeMarket, '/cart');
            cLink.textContent = 'Open Cart 4B Freight Summary';
            resultEl.appendChild(cLink);
          }
        } else {
          resultEl.hidden = true;
        }
      }

      var blueprints = Array.isArray(slice.blueprints) ? slice.blueprints : [];
      if (!blueprints.length) {
        grid.replaceChildren(makeCalibrationCard({
          mechanism: 's3',
          tierBadge: '3 / 4 / 6-Piece Restock',
          title: isCa ? 'S3 30-Second Hardware Restock Blueprints (Calibrating)' : 'S3 30-Second Routine Restock Blueprints (Calibrating)',
          description: isCa
            ? 'Curated 3, 4, and 6-piece tabletop hardware blueprints pre-checked for Canadian non-food DDP compliance and sea consolidation thresholds. Zero automatic billing.'
            : 'Curated 3, 4, and 6-piece pantry & tabletop restock blueprints with deterministic lane validation and freight perk check. Zero subscriptions or auto-billing.',
          ruleNote: 'Manual One-Tap Load · Shipping R47.1 Aligned',
          ctaHref: routeHref(mctx.routeMarket, '/pages/bundles'),
          ctaLabel: 'Configure Custom Box'
        }));
        return;
      }

      var frag = document.createDocumentFragment();
      blueprints.forEach(function (bp) {
        var card = document.createElement('article');
        card.className = 'sv-priv-mech-card';
        card.setAttribute('data-sv-priv-blueprint-id', bp.blueprint_id);
        if (bp.ext_json !== undefined) {
          try { card.setAttribute('data-sv-ext-json', typeof bp.ext_json === 'string' ? bp.ext_json : JSON.stringify(bp.ext_json)); } catch (e) {}
        }

        var tag = document.createElement('span');
        tag.className = 'sv-priv-calibration-tag';
        tag.textContent = (bp.source === 'recent_box' ? 'Recent Box' : 'Official Blueprint') + ' · ' + bp.units + ' pcs';

        var h3 = document.createElement('h3');
        h3.textContent = bp.blueprint_id + ' · ' + s.formatMoney(bp.total_minor || 0, mctx.routeMarket);

        var ul = document.createElement('ul');
        ul.className = 'sv-priv-blueprint-items';
        var resolvedItems = [];
        (Array.isArray(bp.items) ? bp.items : []).forEach(function (it) {
          var effectiveItem = it.available !== false ? it : (it.substitute_item || it);
          if (isCa && (effectiveItem.is_food === true || effectiveItem.ca_month1_food_lock === true)) return;
          resolvedItems.push(Object.assign({}, effectiveItem, { quantity: it.quantity || effectiveItem.quantity || 1 }));
          var li = document.createElement('li');
          li.textContent = (effectiveItem.title || effectiveItem.product_id) + ' × ' + (it.quantity || 1) + (it.available === false && it.substitute_item ? ' (Pool Substitute)' : '');
          ul.appendChild(li);
        });

        var foot = document.createElement('div');
        foot.className = 'sv-priv-mech-foot';

        var evalBtn = document.createElement('button');
        evalBtn.type = 'button';
        evalBtn.className = 'sv-priv-action-btn sv-priv-action-btn--ghost';
        evalBtn.setAttribute('data-sv-priv-eval-bp', bp.blueprint_id);
        evalBtn.textContent = 'Evaluate Freight Perk';
        evalBtn.addEventListener('click', function () {
          var claim = rtApi && typeof rtApi.readPrivilegeS1Claim === 'function' ? rtApi.readPrivilegeS1Claim(mctx.routeMarket) : null;
          var postcode = (rtApi && typeof rtApi.readSessionPostcode === 'function' ? rtApi.readSessionPostcode(mctx.routeMarket) : '') || mctx.urbanBaselinePostcode;
          evalBtn.disabled = true;
          evalBtn.textContent = 'Evaluating...';
          rtApi.postPrivilegeFreightEval({
            market: mctx.workerMarket,
            country: mctx.country,
            currency: mctx.currency,
            postalCode: postcode,
            box_items: toApiBoxItems(resolvedItems, rtApi),
            companion_sample_id: claim ? claim.sample_id : undefined,
            restock_blueprint_id: bp.blueprint_id,
            shippingPreferences: { regularMethod: 'sea', mtoMethod: 'sea', combineNonAir: true, mergeAllByAir: false }
          }).then(function (res) {
            evalBtn.disabled = false;
            evalBtn.textContent = 'Evaluate Freight Perk';
            if (res && res.ok && res.data && res.data.ok) {
              var fe = res.data;
              var copayNote = typeof fe.air_copay_minor === 'number' ? (' · Optional Air Copay ' + s.formatMoney(fe.air_copay_minor, mctx.routeMarket)) : '';
              var laneNote = fe.companion_lane_compatible ? 'Lane compatible' : ('Lane alert: ' + (fe.reason || 'mismatch'));
              s.dispatchSlice('privilegeView', {
                type: 'SET_S3_FREIGHT',
                freightEval: fe,
                feedback: 'Freight Eval (' + bp.blueprint_id + '): ' + fe.paid_eligible_count + ' paid pcs · ' + fe.sea_perk_unit_count + ' sea-perk units · ' + laneNote + (fe.restock_perk_eligible ? ' · Restock Freight Perk Eligible' : '') + copayNote
              });
            } else {
              s.dispatchSlice('privilegeView', {
                type: 'SET_S3_FREIGHT',
                freightEval: null,
                feedback: 'Freight evaluation paused gracefully. Standard Shipping R47.1 quote in Cart remains active.'
              });
            }
          });
        });

        var loadBtn = document.createElement('button');
        loadBtn.type = 'button';
        loadBtn.className = 'sv-priv-action-btn';
        loadBtn.setAttribute('data-sv-priv-load-bp', bp.blueprint_id);
        loadBtn.textContent = 'Load Blueprint to Box';
        loadBtn.addEventListener('click', function () {
          resolvedItems.forEach(function (it) {
            var q = Math.max(1, Number(it.quantity || 1));
            for (var k = 0; k < q; k++) {
              s.addSlot({
                product_id: it.product_id,
                sku_id: it.product_id,
                variant_id: it.variant_id,
                title: it.title || it.product_id,
                price_minor: Number(it.price_minor || 0),
                grams: Number(it.grams || 400),
                currency: mctx.currency,
                fulfillment_type: it.fulfillment_type || 'regular',
                bundle_eligible: it.bundle_eligible !== false,
                freight_discount_eligible: it.freight_discount_eligible !== false,
                ca_month1_food_lock: isCa ? false : !!it.ca_month1_food_lock,
                is_food: isCa ? false : !!it.is_food,
                image: it.image || ''
              });
            }
          });
          s.dispatchSlice('privilegeView', {
            type: 'SET_S3_FREIGHT',
            freightEval: slice.freightEval,
            feedback: 'Blueprint ' + bp.blueprint_id + ' (' + bp.units + ' paid pieces) loaded into your Active Box.'
          });
        });

        foot.appendChild(evalBtn);
        foot.appendChild(loadBtn);
        card.appendChild(tag);
        card.appendChild(h3);
        card.appendChild(ul);
        card.appendChild(foot);
        frag.appendChild(card);
      });
      grid.replaceChildren(frag);
    }

    function renderAll() {
      rtReady.then(function (rtApi) {
        var activeRt = rtApi || rt;
        var st = s.getState();
        var mctx = activeRt && typeof activeRt.resolveMarketContext === 'function'
          ? activeRt.resolveMarketContext(st.market)
          : { routeMarket: st.market || 'en-us', workerMarket: 'us', country: 'US', currency: 'USD', urbanBaselinePostcode: '10001' };
        var slice = s.getSlice('privilegeView') || {};
        var isCa = mctx.workerMarket === 'ca' || slice.caNonFoodOnly === true;

        syncHeroVisualForMarket(activeRt, isCa);
        renderEntitlementBar(activeRt, slice, mctx, isCa);
        renderS1Section(activeRt, slice, mctx, isCa);
        renderS2Section(activeRt, slice, mctx, isCa);
        renderS3Section(activeRt, slice, mctx, isCa);
        root.setAttribute('data-sv-privilege-hydrated', slice.loaded ? 'true' : 'loading');
        root.setAttribute('data-sv-privilege-failopen', slice.failOpen ? 'true' : 'false');
      });
    }

    function hydrateLivePrivilege() {
      rtReady.then(function (rtApi) {
        var activeRt = rtApi || rt;
        var st = s.getState();
        var mctx = activeRt.resolveMarketContext(st.market);
        var paidCount = countPaidUnits(getActivePaidSlots(s, activeRt));
        if (typeof activeRt.fetchShippingV2 === 'function') activeRt.fetchShippingV2();

        Promise.all([
          activeRt.fetchPrivilegeHub(mctx.routeMarket, { boxCount: Math.min(6, paidCount) }),
          typeof activeRt.fetchPrivilegeAccessDrops === 'function' ? activeRt.fetchPrivilegeAccessDrops(mctx.routeMarket) : Promise.resolve({ ok: false }),
          typeof activeRt.fetchPrivilegeRestockBlueprints === 'function' ? activeRt.fetchPrivilegeRestockBlueprints(mctx.routeMarket) : Promise.resolve({ ok: false })
        ]).then(function (results) {
          var hubRes = results[0] || {};
          var dropsRes = results[1] || {};
          var bpRes = results[2] || {};
          var hubOk = !!(hubRes.ok && hubRes.data && hubRes.data.ok);
          var hubData = hubOk ? hubRes.data : {};
          var samples = Array.isArray(hubData.samples)
            ? hubData.samples
            : (hubData.mechanisms && hubData.mechanisms.s1_companion && Array.isArray(hubData.mechanisms.s1_companion.samples) ? hubData.mechanisms.s1_companion.samples : []);
          var drops = (dropsRes.ok && dropsRes.data && Array.isArray(dropsRes.data.drops)) ? dropsRes.data.drops : [];
          var blueprints = (bpRes.ok && bpRes.data && Array.isArray(bpRes.data.blueprints)) ? bpRes.data.blueprints : [];
          var claim = typeof activeRt.readPrivilegeS1Claim === 'function' ? activeRt.readPrivilegeS1Claim(mctx.routeMarket) : null;
          s.dispatchSlice('privilegeView', {
            type: 'HYDRATE_LIVE',
            failOpen: !hubOk,
            hub: hubData,
            samples: samples,
            drops: drops,
            blueprints: blueprints,
            entitlement: hubData.entitlement || undefined,
            caNonFoodOnly: hubData.caNonFoodOnly !== undefined ? !!hubData.caNonFoodOnly : (mctx.workerMarket === 'ca'),
            selectedSampleId: claim ? claim.sample_id : (samples[0] ? samples[0].sample_id : '')
          });
          renderAll();
        }).catch(function () {
          s.dispatchSlice('privilegeView', {
            type: 'HYDRATE_LIVE',
            failOpen: true,
            samples: [],
            drops: [],
            blueprints: [],
            caNonFoodOnly: mctx.workerMarket === 'ca'
          });
          renderAll();
        });
      });
    }

    var lastMarket = s.getState().market;
    d.registerTemplate('privilege-v2', {
      mount: function () {
        renderAll();
        hydrateLivePrivilege();
      },
      onStoreUpdate: function () {
        var curM = s.getState().market;
        if (curM !== lastMarket) {
          lastMarket = curM;
          hydrateLivePrivilege();
        } else {
          renderAll();
        }
      }
    });

    global.addEventListener('sv:privilege:claim-changed', function () {
      renderAll();
    });
  }

  if (document.readyState !== 'loading') bootPrivilegeTemplate();
  else document.addEventListener('DOMContentLoaded', bootPrivilegeTemplate);
})(window);
