/**
 * SpaceVanta MTO Studio 1-to-2-to-3 Model Spine Controller (`web/public/sv-mto-studio/sv-mto-studio.js`)
 * Authority: L5_mto_A_v02_手册.md + PATCH_DISPATCH_mto_A_v02_1.md
 * - Single reactive source of truth: window.SpaceVanta.models.mto.activeSelection (<=120ms sync, CLS=0)
 * - 3-Tier Dynamic Slot Resolver: Admin T10 overrides -> CatalogFeedAdapter market compliance -> Proxy Pedestal
 * - Bidirectional Section 1 <-> Section 2 anchor sync (HS_ENGRAVE_ZONE, HS_FOOTPRINT_DIM, HS_MATERIAL_PROOF)
 * - Bound Section 3 dual-mode capsule: Track A Routine Box handoff + Track B $0 feasibility request + 3-way status rail
 * - Strict zero innerHTML, zero hardcoded prices, zero Z1 animation, 3-click idempotency lock, SFX-3 ack pulse.
 */
(function (global) {
  'use strict';

  var CM_PER_INCH = 2.54;
  var ROUTINE_STORAGE_KEY = 'sv_routine_draft_v1';
  var HANDOFF_STORAGE_KEY = 'sv_hcs_mto_draft';
  var STAGE_V02_SHA256 = 'f9bab4d773f64398ee2916be2c003989a4ce06e78128f42717146784e81958d6';

  function round1(n) {
    return Math.round(Number(n) * 10) / 10;
  }

  function formatUnitVal(cmVal, unit) {
    var v = Number(cmVal) || 0;
    return unit === 'in' ? round1(v / CM_PER_INCH) : round1(v);
  }

  function toCmVal(displayVal, unit) {
    var v = Number(displayVal);
    if (!isFinite(v)) return 0;
    return unit === 'in' ? round1(v * CM_PER_INCH) : round1(v);
  }

  function clearAndAppendTextItems(listEl, lines) {
    if (!listEl) return;
    var frag = document.createDocumentFragment();
    (lines || []).forEach(function (txt) {
      var li = document.createElement('li');
      li.textContent = String(txt || '');
      frag.appendChild(li);
    });
    listEl.replaceChildren(frag);
  }

  function resolveMarketPrefix(mkt) {
    var m = String(mkt || 'hk').toLowerCase();
    return m && m !== 'hk' ? ('/en-' + m) : '';
  }

  function initStudio(root) {
    if (!root || root.dataset.svMsBound === 'true') return;
    var SV = global.SpaceVanta;
    if (!SV || !SV.models || !SV.models.mto) return;
    root.dataset.svMsBound = 'true';

    var mto = SV.models.mto;
    var cat = SV.catalog;

    // DOM handles
    var marketPill = root.querySelector('[data-sv-ms-market-pill]');
    var satBtns = Array.prototype.slice.call(root.querySelectorAll('[data-sv-ms-slot]'));
    var viewportEl = root.querySelector('[data-sv-ms-viewport]');
    var coldImgEl = root.querySelector('[data-sv-ms-cold-img]');
    var activeSkuEl = root.querySelector('[data-sv-ms-active-sku]');
    var activeTitleEl = root.querySelector('[data-sv-ms-active-title]');
    var toggleSpecBtn = root.querySelector('[data-sv-ms-toggle-spec]');
    var promoteBtn = root.querySelector('[data-sv-ms-promote-3d]');
    var shortSpecEl = root.querySelector('[data-sv-ms-short-spec]');
    var shortOriginEl = root.querySelector('[data-sv-ms-short-origin]');
    var shortLeadEl = root.querySelector('[data-sv-ms-short-lead]');
    var shortSourceEl = root.querySelector('[data-sv-ms-short-source]');
    var stageStatusEl = root.querySelector('[data-sv-ms-stage-status]');
    var spineEl = root.querySelector('[data-sv-ms-spine]');
    var spineLowerEl = root.querySelector('[data-sv-ms-spine-lower]');

    // Section 2
    var s2TitleEl = root.querySelector('[data-sv-ms-s2-title]');
    var unitBtns = Array.prototype.slice.call(root.querySelectorAll('[data-sv-ms-unit]'));
    var unitLbls = Array.prototype.slice.call(root.querySelectorAll('[data-sv-ms-unit-lbl]'));
    var anchorCards = Array.prototype.slice.call(root.querySelectorAll('[data-sv-ms-anchor-card]'));
    var engraveZoneEl = root.querySelector('[data-sv-ms-engrave-zone]');
    var engraveMethodEl = root.querySelector('[data-sv-ms-engrave-method]');
    var engraveCountEl = root.querySelector('[data-sv-ms-engrave-count]');
    var engraveInput = root.querySelector('[data-sv-ms-engrave-input]');
    var engraveErrorEl = root.querySelector('[data-sv-ms-engrave-error]');
    var dimRangeBadge = root.querySelector('[data-sv-ms-dim-range-badge]');
    var dimPresetsEl = root.querySelector('[data-sv-ms-dim-presets]');
    var dimWInput = root.querySelector('[data-sv-ms-dim-w]');
    var dimDInput = root.querySelector('[data-sv-ms-dim-d]');
    var dimHInput = root.querySelector('[data-sv-ms-dim-h]');
    var dimBoundsEl = root.querySelector('[data-sv-ms-dim-bounds]');
    var labIdEl = root.querySelector('[data-sv-ms-lab-id]');
    var labLinkEl = root.querySelector('[data-sv-ms-lab-link]');
    var matSummaryEl = root.querySelector('[data-sv-ms-mat-summary]');
    var matStandardsEl = root.querySelector('[data-sv-ms-mat-standards]');
    var approvedListEl = root.querySelector('[data-sv-ms-approved-list]');
    var declinedListEl = root.querySelector('[data-sv-ms-declined-list]');

    // Section 3
    var s3ThumbEl = root.querySelector('[data-sv-ms-s3-thumb]');
    var s3TrackEl = root.querySelector('[data-sv-ms-s3-track]');
    var s3TitleEl = root.querySelector('[data-sv-ms-s3-title]');
    var s3SkuEl = root.querySelector('[data-sv-ms-s3-sku]');
    var s3DimsEl = root.querySelector('[data-sv-ms-s3-dims]');
    var s3EngraveEl = root.querySelector('[data-sv-ms-s3-engrave]');
    var s3LabEl = root.querySelector('[data-sv-ms-s3-lab]');
    var trackABox = root.querySelector('[data-sv-ms-track-a-box]');
    var addRoutineBtn = root.querySelector('[data-sv-ms-add-routine]');
    var openBundlesLink = root.querySelector('[data-sv-ms-open-bundles]');
    var routineFeedbackEl = root.querySelector('[data-sv-ms-routine-feedback]');
    var formEl = root.querySelector('[data-sv-ms-form]');
    var emailInput = root.querySelector('[data-sv-ms-email]');
    var qtyInput = root.querySelector('[data-sv-ms-qty]');
    var notesInput = root.querySelector('[data-sv-ms-notes]');
    var hpInput = root.querySelector('[data-sv-ms-hp]');
    var submitBtn = root.querySelector('[data-sv-ms-submit]');
    var receiptEl = root.querySelector('[data-sv-ms-receipt]');
    var receiptCodeEl = root.querySelector('[data-sv-ms-receipt-code]');
    var receiptMsgEl = root.querySelector('[data-sv-ms-receipt-msg]');
    var formErrorEl = root.querySelector('[data-sv-ms-form-error]');
    var trackInput = root.querySelector('[data-sv-ms-track-input]');
    var trackBtn = root.querySelector('[data-sv-ms-track-btn]');
    var statusCard = root.querySelector('[data-sv-ms-status-card]');
    var statusCodeEl = root.querySelector('[data-sv-ms-status-code]');
    var statusBadgeEl = root.querySelector('[data-sv-ms-status-badge]');
    var statusRailEl = root.querySelector('[data-sv-ms-status-rail]');
    var statusSummaryEl = root.querySelector('[data-sv-ms-status-summary]');
    var statusHoldEl = root.querySelector('[data-sv-ms-status-hold]');
    var statusReasonEl = root.querySelector('[data-sv-ms-status-reason]');
    var statusActionsEl = root.querySelector('[data-sv-ms-status-actions]');

    var stageHandle = null;
    var sfx3Handle = null;
    var lastSubmitTs = 0;
    var lastIdemKey = '';
    var bundlesBase = root.getAttribute('data-sv-bundles-route') || '/pages/bundles';

    function readAdminOverrides() {
      return {
        mto_slot_1_sku: root.getAttribute('data-sv-slot-1') || '',
        mto_slot_2_sku: root.getAttribute('data-sv-slot-2') || '',
        mto_slot_3_sku: root.getAttribute('data-sv-slot-3') || '',
        mto_slot_4_sku: root.getAttribute('data-sv-slot-4') || ''
      };
    }

    function currentMarket() {
      var m = SV.market && typeof SV.market.get === 'function' ? SV.market.get() : { key: 'hk', country: 'HK' };
      return String(m.key || 'hk').toLowerCase();
    }

    function renderSatelliteCards(slots, activeIndex) {
      satBtns.forEach(function (btn, idx) {
        var item = slots[idx];
        btn.setAttribute('aria-selected', idx === activeIndex ? 'true' : 'false');
        if (!item) {
          btn.hidden = true;
          return;
        }
        btn.hidden = false;
        btn.setAttribute('data-sv-sku', item.sku);
        btn.setAttribute('data-sv-source', item.resolvedSource || '');

        var top = document.createElement('span');
        top.className = 'sv-ms__sat-top';
        var skuEl = document.createElement('span');
        skuEl.className = 'sv-ms__sat-sku';
        skuEl.textContent = '0' + (idx + 1) + ' · ' + item.sku;
        var tagEl = document.createElement('span');
        tagEl.className = 'sv-ms__seal';
        tagEl.textContent = item.isProxy ? 'Universal Proxy' : (item.track === 'mto_express' ? '48h–7d' : 'DDP Sea');
        top.appendChild(skuEl);
        top.appendChild(tagEl);

        var titleEl = document.createElement('strong');
        titleEl.className = 'sv-ms__sat-title';
        titleEl.textContent = item.title;

        var metaEl = document.createElement('span');
        metaEl.className = 'sv-ms__sat-meta';
        metaEl.textContent = item.shortLabel || item.trackLabel;

        btn.replaceChildren(top, titleEl, metaEl);
      });
    }

    function renderSection1(snap) {
      var item = snap.item;
      if (!item) return;
      renderSatelliteCards(snap.slots, snap.index);
      if (activeSkuEl) activeSkuEl.textContent = item.sku + (item.isProxy ? ' · SV_MTO_PROXY_PEDESTAL' : '');
      if (activeTitleEl) activeTitleEl.textContent = item.title;
      if (shortOriginEl) shortOriginEl.textContent = 'Workshop: ' + item.originWorkshop;
      if (shortLeadEl) shortLeadEl.textContent = 'Fulfillment: ' + item.leadTimeLabel;
      if (shortSourceEl) {
        shortSourceEl.textContent = item.reroutedFromSku
          ? ('Market Compliance Gate: Automatically routed from ' + item.reroutedFromSku + ' for ' + snap.market.toUpperCase() + ' tariff compliance.')
          : ('Slot Resolver: ' + (item.resolvedSource || 'level2_catalog_default'));
      }
      if (!stageHandle && coldImgEl && item.coldImage) {
        coldImgEl.src = item.coldImage;
        coldImgEl.alt = item.title + ' — 4000K studio specimen preview';
      }
      if (stageHandle && typeof stageHandle.updateSlotItems === 'function') {
        stageHandle.updateSlotItems(snap.slots, snap.index);
      }
    }

    function renderSection2(snap) {
      var item = snap.item;
      if (!item) return;
      var draft = snap.draftSpec;
      var unit = draft.unit || 'cm';

      if (s2TitleEl) s2TitleEl.textContent = item.title;
      unitBtns.forEach(function (b) {
        b.setAttribute('aria-pressed', b.getAttribute('data-sv-ms-unit') === unit ? 'true' : 'false');
      });
      unitLbls.forEach(function (el) { el.textContent = unit; });

      // Anchor 1: Engraving
      var eng = item.engraveSpec || { maxChars: 18, zone: '', method: '', placeholder: '' };
      if (engraveZoneEl) engraveZoneEl.textContent = eng.zone || '';
      if (engraveMethodEl) engraveMethodEl.textContent = eng.method || '';
      if (engraveInput) {
        engraveInput.maxLength = eng.maxChars || 20;
        engraveInput.placeholder = eng.placeholder || '';
        if (engraveInput.value !== (draft.engraveText || '')) {
          engraveInput.value = draft.engraveText || '';
        }
      }
      if (engraveCountEl) {
        engraveCountEl.textContent = String((draft.engraveText || '').length) + ' / ' + String(eng.maxChars || 20);
      }

      // Anchor 2: Footprint Dimensions
      var dim = item.dimSpecCm || { minCm: { w: 10, d: 10, h: 10 }, maxCm: { w: 60, d: 40, h: 90 }, presets: [] };
      if (dimRangeBadge) dimRangeBadge.textContent = dim.fixedArchitecture ? 'Calibrated Vessel Sizes' : 'Custom Tolerance Envelope';
      if (dimWInput) {
        dimWInput.min = String(formatUnitVal(dim.minCm.w, unit));
        dimWInput.max = String(formatUnitVal(dim.maxCm.w, unit));
        dimWInput.value = String(formatUnitVal(draft.wCm, unit));
      }
      if (dimDInput) {
        dimDInput.min = String(formatUnitVal(dim.minCm.d, unit));
        dimDInput.max = String(formatUnitVal(dim.maxCm.d, unit));
        dimDInput.value = String(formatUnitVal(draft.dCm, unit));
      }
      if (dimHInput) {
        dimHInput.min = String(formatUnitVal(dim.minCm.h, unit));
        dimHInput.max = String(formatUnitVal(dim.maxCm.h, unit));
        dimHInput.value = String(formatUnitVal(draft.hCm, unit));
      }
      if (dimBoundsEl) {
        dimBoundsEl.textContent = 'Safe range: W ' + formatUnitVal(dim.minCm.w, unit) + '–' + formatUnitVal(dim.maxCm.w, unit)
          + ' × D ' + formatUnitVal(dim.minCm.d, unit) + '–' + formatUnitVal(dim.maxCm.d, unit)
          + ' × H ' + formatUnitVal(dim.minCm.h, unit) + '–' + formatUnitVal(dim.maxCm.h, unit) + ' ' + unit;
      }
      if (dimPresetsEl) {
        var pFrag = document.createDocumentFragment();
        (dim.presets || []).forEach(function (pr) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'sv-ms__preset-btn';
          b.setAttribute('aria-pressed', draft.presetId === pr.id ? 'true' : 'false');
          b.textContent = pr.label;
          b.addEventListener('click', function (ev) {
            ev.stopPropagation();
            mto.setActiveProduct(snap.index, { wCm: pr.w, dCm: pr.d, hCm: pr.h, presetId: pr.id });
            focusModelAnchor('HS_FOOTPRINT_DIM');
          });
          pFrag.appendChild(b);
        });
        dimPresetsEl.replaceChildren(pFrag);
      }

      // Anchor 3: Material Proof
      var mp = item.materialProof || { reportId: '', summary: '', standards: [] };
      if (labIdEl) labIdEl.textContent = mp.reportId || 'PENDING';
      if (labLinkEl) {
        labLinkEl.href = (cat && typeof cat.resolveLabArchiveUrl === 'function')
          ? cat.resolveLabArchiveUrl(item, snap.market)
          : (resolveMarketPrefix(snap.market) + '/pages/quality-lab-reports');
      }
      if (matSummaryEl) matSummaryEl.textContent = mp.summary || '';
      clearAndAppendTextItems(matStandardsEl, mp.standards || []);

      // Active anchor highlight
      anchorCards.forEach(function (card) {
        var key = card.getAttribute('data-sv-ms-anchor-card');
        card.setAttribute('data-active', snap.activeAnchor === key ? 'true' : 'false');
      });

      // Approved vs Declined boundaries (+ market-gated redlines from CatalogFeedAdapter)
      clearAndAppendTextItems(approvedListEl, item.approvedScope || []);
      var declined = (item.declinedBoundaries || []).slice();
      if (cat && typeof cat.getBlockedRules === 'function') {
        cat.getBlockedRules(snap.market).slice(0, 3).forEach(function (rule) {
          declined.push(rule.label);
        });
      }
      clearAndAppendTextItems(declinedListEl, declined);
    }

    function renderSection3(snap) {
      var item = snap.item;
      if (!item) return;
      var draft = snap.draftSpec;
      var unit = draft.unit || 'cm';

      if (s3ThumbEl && item.coldImage) {
        s3ThumbEl.src = item.coldImage;
        s3ThumbEl.alt = item.title + ' — bound request specimen';
      }
      if (s3TrackEl) s3TrackEl.textContent = item.trackLabel;
      if (s3TitleEl) s3TitleEl.textContent = item.title;
      if (s3SkuEl) s3SkuEl.textContent = item.sku;
      if (s3DimsEl) {
        s3DimsEl.textContent = formatUnitVal(draft.wCm, unit) + ' × ' + formatUnitVal(draft.dCm, unit) + ' × ' + formatUnitVal(draft.hCm, unit) + ' ' + unit;
      }
      if (s3EngraveEl) {
        s3EngraveEl.textContent = draft.engraveText ? ('"' + draft.engraveText + '"') : 'None (Standard Blank)';
      }
      if (s3LabEl) {
        s3LabEl.textContent = (item.materialProof && item.materialProof.reportId) || '72h Review';
      }
      if (trackABox) {
        trackABox.hidden = item.track !== 'mto_express';
      }
      if (openBundlesLink) {
        openBundlesLink.setAttribute('href', resolveMarketPrefix(snap.market) + bundlesBase);
      }
    }

    function renderAll(snap) {
      if (!snap || !snap.item) return;
      if (marketPill) {
        marketPill.textContent = 'Market: ' + snap.market.toUpperCase() + ' · Local Currency DDP · Human Review';
      }
      renderSection1(snap);
      renderSection2(snap);
      renderSection3(snap);
    }

    function focusModelAnchor(anchorKey) {
      mto.setActiveAnchor(anchorKey);
      if (stageHandle && typeof stageHandle.focusAnchor === 'function') {
        stageHandle.focusAnchor(anchorKey);
      }
    }

    function bindSfx3ForStage(handle) {
      if (!SV.sfx3 || typeof SV.sfx3.bindStage !== 'function') return;
      sfx3Handle = SV.sfx3.bindStage({
        hostEl: viewportEl,
        stageHandle: handle,
        expectedModelSha256: STAGE_V02_SHA256,
        availableMountNodes: handle && typeof handle.getMountNodes === 'function' ? handle.getMountNodes() : [],
        onFallback: function (info) {
          if (info && info.fallback === 'cold_2d' && viewportEl) {
            if (stageHandle && typeof stageHandle.dispose === 'function') {
              stageHandle.dispose();
              stageHandle = null;
            }
            var cur = mto.activeSelection;
            mto.mountCold(viewportEl, (cur.item && cur.item.coldImageKey) || 'stage');
          }
        }
      });
    }

    function promote3DStage(triggerEl) {
      if (typeof mto.openSpatialFloat === 'function') {
        if (stageStatusEl) stageStatusEl.textContent = 'Spatial 3D Calibration Studio active (studio_full · shared 1+4 engine).';
        var sess = mto.openSpatialFloat({
          authorityMode: 'studio_full',
          triggerEl: triggerEl || promoteBtn || viewportEl,
          market: currentMarket(),
          adminOverrides: readAdminOverrides(),
          externalSpineEl: spineEl,
          externalSpineLowerEl: spineLowerEl,
          onClose: function () {
            if (stageStatusEl) stageStatusEl.textContent = 'Returned to S0 Cold 2D studio preview (0 WebGL). Click Inspect 3D anytime to re-open.';
          }
        });
        return (sess && sess.ready) ? sess.ready : Promise.resolve(sess);
      }
      if (!viewportEl || stageHandle) return Promise.resolve(stageHandle);
      var snap = mto.activeSelection;
      if (stageStatusEl) stageStatusEl.textContent = 'Loading calibrated 3D specimen stage...';
      return mto.mountHot(viewportEl, 'v1c', {
        lod: (global.innerWidth || 1280) >= 768 ? 'lod0' : 'lod1',
        slotItems: snap.slots,
        showHotspots: true,
        onMtoSlotSelect: function (sIdx) {
          mto.setActiveProduct(sIdx);
        },
        onMtoCenterInfo: function () {
          if (shortSpecEl) {
            shortSpecEl.hidden = !shortSpecEl.hidden;
            if (toggleSpecBtn) toggleSpecBtn.setAttribute('aria-expanded', String(!shortSpecEl.hidden));
          }
        },
        onMtoHotspotSelect: function (anchorKey) {
          mto.setActiveAnchor(anchorKey);
          var card = root.querySelector('[data-sv-ms-anchor-card="' + anchorKey + '"]');
          if (card && typeof card.scrollIntoView === 'function') {
            try { card.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (_) {}
          }
        },
        onWebglLost: function () {
          if (sfx3Handle && typeof sfx3Handle.notifyWebglContextLost === 'function') {
            sfx3Handle.notifyWebglContextLost();
          }
          if (stageStatusEl) stageStatusEl.textContent = 'WebGL context paused — silently restored Cold 2D studio specimen.';
        }
      }).then(function (h) {
        if (h && h.mode === 'hot') {
          stageHandle = h;
          viewportEl.setAttribute('data-sv-webgl', '1');
          h.updateSlotItems(mto.activeSelection.slots, mto.activeSelection.index);
          bindSfx3ForStage(h);
          if (promoteBtn) promoteBtn.textContent = '3D Active';
          if (stageStatusEl) stageStatusEl.textContent = 'Interactive 3D specimen active (bbox.min.y = 0.0000m). Drag to orbit, click 01–03 anchors to sync Section 02.';
        } else {
          if (stageStatusEl) stageStatusEl.textContent = 'Cold 2D fallback active (3D disabled or offline). All Sections 01–03 remain fully interactive.';
        }
        return h;
      });
    }

    // Bind Section 1 interactions
    satBtns.forEach(function (btn, idx) {
      btn.addEventListener('click', function () {
        mto.setActiveProduct(idx);
      });
    });

    if (toggleSpecBtn && shortSpecEl) {
      toggleSpecBtn.addEventListener('click', function () {
        shortSpecEl.hidden = !shortSpecEl.hidden;
        toggleSpecBtn.setAttribute('aria-expanded', String(!shortSpecEl.hidden));
      });
    }
    if (promoteBtn) {
      promoteBtn.addEventListener('click', function () { promote3DStage(promoteBtn); });
    }
    if (viewportEl) {
      if (global.SpaceVanta && typeof global.SpaceVanta.bindSafeTapPromote === 'function') {
        global.SpaceVanta.bindSafeTapPromote(viewportEl, function () {
          promote3DStage(viewportEl);
        }, { maxMovePx: 8, maxDurationMs: 380 });
      } else {
        viewportEl.addEventListener('click', function () {
          promote3DStage(viewportEl);
        });
      }
    }

    // Bind Section 2 interactions
    unitBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var u = btn.getAttribute('data-sv-ms-unit') === 'in' ? 'in' : 'cm';
        mto.setActiveProduct(mto.activeSelection.index, { unit: u });
      });
    });

    anchorCards.forEach(function (card) {
      var anchorKey = card.getAttribute('data-sv-ms-anchor-card');
      card.addEventListener('click', function () { focusModelAnchor(anchorKey); });
      card.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          focusModelAnchor(anchorKey);
        }
      });
    });

    if (engraveInput) {
      engraveInput.addEventListener('input', function () {
        var snap = mto.activeSelection;
        var spec = (snap.item && snap.item.engraveSpec) || { maxChars: 20 };
        var raw = engraveInput.value || '';
        if (cat && typeof cat.checkEngraveCompliance === 'function') {
          var chk = cat.checkEngraveCompliance(raw, spec);
          if (!chk.ok) {
            if (engraveErrorEl) {
              engraveErrorEl.textContent = chk.message;
              engraveErrorEl.hidden = false;
            }
            return;
          }
          if (engraveErrorEl) engraveErrorEl.hidden = true;
          mto.setActiveProduct(snap.index, { engraveText: chk.sanitized });
          return;
        }
        if (engraveErrorEl) engraveErrorEl.hidden = true;
        mto.setActiveProduct(snap.index, { engraveText: raw.slice(0, spec.maxChars || 20) });
      });
    }

    function onDimChange() {
      var snap = mto.activeSelection;
      var unit = snap.draftSpec.unit || 'cm';
      var bounds = (snap.item && snap.item.dimSpecCm) || { minCm: { w: 5, d: 5, h: 5 }, maxCm: { w: 120, d: 80, h: 150 } };
      function clamp(val, minV, maxV) {
        return Math.max(minV, Math.min(maxV, val));
      }
      var wCm = clamp(toCmVal(dimWInput && dimWInput.value, unit), bounds.minCm.w, bounds.maxCm.w);
      var dCm = clamp(toCmVal(dimDInput && dimDInput.value, unit), bounds.minCm.d, bounds.maxCm.d);
      var hCm = clamp(toCmVal(dimHInput && dimHInput.value, unit), bounds.minCm.h, bounds.maxCm.h);
      mto.setActiveProduct(snap.index, { wCm: wCm, dCm: dCm, hCm: hCm, presetId: '' });
      focusModelAnchor('HS_FOOTPRINT_DIM');
    }
    [dimWInput, dimDInput, dimHInput].forEach(function (inp) {
      if (inp) inp.addEventListener('change', onDimChange);
    });

    // Bind Section 3 Track A Routine Box handoff (writes localStorage['sv_routine_draft_v1']; Defense #4 gated)
    if (addRoutineBtn) {
      addRoutineBtn.addEventListener('click', function () {
        var snap = mto.activeSelection;
        if (!snap.item || snap.item.track !== 'mto_express') return;
        var engCheck = (cat && typeof cat.checkEngraveCompliance === 'function')
          ? cat.checkEngraveCompliance((engraveInput && engraveInput.value) || snap.draftSpec.engraveText || '', snap.item.engraveSpec)
          : { ok: true };
        if (!engCheck.ok) {
          if (routineFeedbackEl) {
            routineFeedbackEl.textContent = engCheck.message;
            routineFeedbackEl.hidden = false;
          }
          return;
        }
        var routineSku = snap.item.routineSkuId || 'p5-anchor-tumbler';
        var written = false;
        try {
          if (global.SVRoutineDraft && typeof global.SVRoutineDraft.getDraft === 'function') {
            var dr = global.SVRoutineDraft.getDraft();
            var emptyIdx = dr.bays.indexOf(null);
            var targetBay = emptyIdx >= 0 ? emptyIdx : 5;
            if (typeof global.SVRoutineDraft.setBay === 'function') {
              global.SVRoutineDraft.setBay(targetBay, routineSku);
              written = true;
            }
          }
          var raw = global.localStorage.getItem(ROUTINE_STORAGE_KEY);
          var parsed = raw ? JSON.parse(raw) : { version: 1, market: snap.market, sourceScene: 'mto-studio', bays: [null, null, null, null, null, null] };
          if (!Array.isArray(parsed.bays) || parsed.bays.length !== 6) parsed.bays = [null, null, null, null, null, null];
          if (!written) {
            var slotIdx = parsed.bays.indexOf(null);
            parsed.bays[slotIdx >= 0 ? slotIdx : 5] = routineSku;
          }
          parsed.engravingText = snap.draftSpec.engraveText || '';
          parsed.mtoExpressSku = snap.item.sku;
          parsed.updatedAt = Date.now();
          global.localStorage.setItem(ROUTINE_STORAGE_KEY, JSON.stringify(parsed));
        } catch (_) {}

        if (routineFeedbackEl) {
          routineFeedbackEl.textContent = 'Saved ' + snap.item.title + (snap.draftSpec.engraveText ? (' ("' + snap.draftSpec.engraveText + '")') : '') + ' into your Routine Box draft. Ships together in 1 DDP parcel.';
          routineFeedbackEl.hidden = false;
        }
        if (SV.kit && typeof SV.kit.toast === 'function') {
          SV.kit.toast('Added to Routine Box draft (sv_routine_draft_v1)');
        }
      });
    }

    // Bind Section 3 Z1 Submit (0ms instant dispatch + 3-click idempotency lock + unified Defense #4 / compliance + dual-mount SFX-3 ack)
    if (formEl) {
      formEl.addEventListener('submit', function (ev) {
        ev.preventDefault();
        if (formErrorEl) formErrorEl.hidden = true;
        var snap = mto.activeSelection;
        var item = snap.item;
        if (!item) return;

        var email = String((emailInput && emailInput.value) || '').trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
          if (formErrorEl) {
            formErrorEl.textContent = 'Please enter a valid email address so our Dongguan engineers can send your feasibility review.';
            formErrorEl.hidden = false;
          }
          if (emailInput) emailInput.focus();
          return;
        }

        var notes = String((notesInput && notesInput.value) || '').trim();
        if (cat && typeof cat.checkMtoCompliance === 'function') {
          var preCheck = cat.checkMtoCompliance({
            sku: item.sku,
            engraveText: (engraveInput && engraveInput.value) || snap.draftSpec.engraveText || '',
            engraveSpec: item.engraveSpec,
            notes: notes,
            market: snap.market
          });
          if (!preCheck.allowed) {
            if (formErrorEl) {
              formErrorEl.textContent = 'Pre-screen compliance block (' + preCheck.reason_code + '): ' + preCheck.label + ' ($0 charged).';
              formErrorEl.hidden = false;
            }
            return;
          }
        }

        // 3-click idempotency lock (2500ms dedupe guard)
        var nowMs = Date.now();
        var specSummary = item.sku + ' · ' + item.title
          + ' | Size: ' + snap.draftSpec.wCm + 'x' + snap.draftSpec.dCm + 'x' + snap.draftSpec.hCm + ' cm'
          + (snap.draftSpec.engraveText ? (' | Engraving: ' + snap.draftSpec.engraveText) : '')
          + (notes ? (' | Notes: ' + notes) : '');
        var idemKey = 'mto:' + item.sku + ':' + email + ':' + specSummary.length;
        if (lastIdemKey === idemKey && (nowMs - lastSubmitTs) < 2500) {
          return;
        }
        lastIdemKey = idemKey;
        lastSubmitTs = nowMs;
        if (submitBtn) submitBtn.disabled = true;

        var payload = {
          kind: 'customize',
          handle: item.handle,
          category: item.track,
          qty: Math.max(1, Math.min(50, parseInt((qtyInput && qtyInput.value) || '1', 10) || 1)),
          text: specSummary,
          email: email,
          market: snap.market.toUpperCase(),
          hp: String((hpInput && hpInput.value) || ''),
          idem: idemKey + ':' + Math.floor(nowMs / 10000)
        };

        mto.submitRequest(payload).then(function (res) {
          if (submitBtn) submitBtn.disabled = false;
          if (res && res.ok && res.code) {
            if (receiptCodeEl) receiptCodeEl.textContent = res.code;
            if (receiptMsgEl) {
              receiptMsgEl.textContent = 'Request logged as Pending Feasibility Review ($0 charged). Our Dongguan engineers will review tolerances & customs compliance within 72 hours and email your ruling.';
            }
            if (receiptEl) receiptEl.hidden = false;
            if (trackInput) trackInput.value = res.code;
            if (sfx3Handle && typeof sfx3Handle.triggerBlueprintAck === 'function') {
              sfx3Handle.triggerBlueprintAck({ stageHandle: stageHandle, spineEl: spineEl, spineLowerEl: spineLowerEl });
            } else if (SV.sfx3 && typeof SV.sfx3.bindStage === 'function') {
              var coldSfx = SV.sfx3.bindStage({ hostEl: viewportEl, expectedModelSha256: STAGE_V02_SHA256 });
              coldSfx.ready.then(function () {
                coldSfx.triggerBlueprintAck({ spineEl: spineEl, spineLowerEl: spineLowerEl });
              });
            }
          } else {
            if (formErrorEl) {
              formErrorEl.textContent = (res && res.error === 'rate_limited')
                ? 'Too many recent requests. Please wait a few minutes before submitting another feasibility request.'
                : 'Could not reach the engineering review service right now ($0 charged). Please retry in a moment.';
              formErrorEl.hidden = false;
            }
          }
        });
      });
    }

    // Bind Section 3 Status Tracker (3-way human ruling + dynamic hold_hours)
    function mapRulingLabel(status) {
      if (status === 'list_sent' || status === 'confirmed' || status === 'paid' || status === 'processing' || status === 'dispatched') {
        return { badge: 'Feasible & Quoted', step: 2 };
      }
      if (status === 'archived') {
        return { badge: 'Adjustment Needed', step: 1 };
      }
      if (status === 'declined' || status === 'declined_by_user' || status === 'cancelled') {
        return { badge: 'Declined · $0 Charged', step: 1 };
      }
      return { badge: 'Pending Feasibility Review ($0)', step: 0 };
    }

    function renderStatusResult(data) {
      if (!statusCard) return;
      if (!data || !data.ok) {
        statusCard.hidden = false;
        if (statusCodeEl) statusCodeEl.textContent = (trackInput && trackInput.value) || 'Lookup';
        if (statusBadgeEl) statusBadgeEl.textContent = 'Not Found';
        if (statusSummaryEl) statusSummaryEl.textContent = 'No request matched that code. Check your SV-XXXX-XXXX confirmation email.';
        if (statusHoldEl) statusHoldEl.hidden = true;
        if (statusReasonEl) statusReasonEl.hidden = true;
        if (statusActionsEl) statusActionsEl.hidden = true;
        return;
      }
      var ruling = mapRulingLabel(data.status);
      statusCard.hidden = false;
      if (statusCodeEl) statusCodeEl.textContent = data.code || '';
      if (statusBadgeEl) statusBadgeEl.textContent = ruling.badge;
      if (statusRailEl) {
        var steps = statusRailEl.querySelectorAll('li');
        Array.prototype.forEach.call(steps, function (li, idx) {
          li.setAttribute('data-reached', idx <= ruling.step ? 'true' : 'false');
        });
      }
      if (statusSummaryEl) {
        statusSummaryEl.textContent = data.summary || ('Status: ' + data.status);
      }
      // Strictly dynamic hold_hours from workers/mto-status API; hidden when absent (PATCH-v02.1 §2-1)
      if (statusHoldEl) {
        if (data.status === 'list_sent' && typeof data.hold_hours === 'number' && data.hold_hours > 0) {
          statusHoldEl.textContent = 'Quote Hold Window: ' + data.hold_hours + ' hours (up to 1 free specification revision available).';
          statusHoldEl.hidden = false;
        } else {
          statusHoldEl.textContent = '';
          statusHoldEl.hidden = true;
        }
      }
      if (statusReasonEl) {
        if (data.reason) {
          statusReasonEl.textContent = 'Engineer Note: ' + data.reason;
          statusReasonEl.hidden = false;
        } else {
          statusReasonEl.textContent = '';
          statusReasonEl.hidden = true;
        }
      }
      if (statusActionsEl) {
        statusActionsEl.replaceChildren();
        if (data.status === 'list_sent') {
          if (data.pay_url) {
            var payA = document.createElement('a');
            payA.className = 'sv-ms__btn-primary';
            payA.href = data.pay_url;
            payA.textContent = 'Approve Quote & Proceed to Secure Checkout';
            statusActionsEl.appendChild(payA);
          }
          if (data.more_left) {
            var revBtn = document.createElement('button');
            revBtn.type = 'button';
            revBtn.className = 'sv-ms__btn-ghost';
            revBtn.textContent = 'Request 1 Free Adjustment';
            revBtn.addEventListener('click', function () {
              mto.actRequest('more', { code: data.code, text: 'Customer requested specification adjustment' }).then(function () {
                lookupStatus(data.code);
              });
            });
            statusActionsEl.appendChild(revBtn);
          }
          var decBtn = document.createElement('button');
          decBtn.type = 'button';
          decBtn.className = 'sv-ms__btn-ghost';
          decBtn.textContent = 'Decline Quote ($0)';
          decBtn.addEventListener('click', function () {
            mto.actRequest('decline', { code: data.code }).then(function () {
              lookupStatus(data.code);
            });
          });
          statusActionsEl.appendChild(decBtn);
          statusActionsEl.hidden = false;
        } else {
          statusActionsEl.hidden = true;
        }
      }
    }

    function lookupStatus(code) {
      var clean = String(code || '').trim().toUpperCase();
      if (!clean) return;
      mto.fetchStatus({ code: clean }).then(renderStatusResult);
    }

    if (trackBtn && trackInput) {
      trackBtn.addEventListener('click', function () {
        lookupStatus(trackInput.value);
      });
    }

    // Subscribe to single reactive source of truth
    mto.subscribe(renderAll);

    // Hydrate initial slot + Zero-Reset URL params (from Home Spatial Float ?slot=...&engrave=...&dim_w=...&dim_d=...&dim_h=...&unit=...&zero_reset=1)
    var qs = new URLSearchParams((global.location && global.location.search) || '');
    var savedDraft = null;
    if (qs.get('zero_reset') === '1') {
      try {
        var rawSaved = global.sessionStorage.getItem(HANDOFF_STORAGE_KEY);
        if (rawSaved) savedDraft = JSON.parse(rawSaved);
      } catch (_) {}
    }
    var urlSlot = qs.get('slot') || qs.get('sku') || (savedDraft && savedDraft.slot) || '';
    var urlEngrave = qs.get('engrave') != null ? qs.get('engrave') : (savedDraft && savedDraft.engrave ? savedDraft.engrave : '');
    var urlDimW = parseFloat(qs.get('dim_w') || (savedDraft && savedDraft.dim_w != null ? String(savedDraft.dim_w) : ''));
    var urlDimD = parseFloat(qs.get('dim_d') || (savedDraft && savedDraft.dim_d != null ? String(savedDraft.dim_d) : ''));
    var urlDimH = parseFloat(qs.get('dim_h') || (savedDraft && savedDraft.dim_h != null ? String(savedDraft.dim_h) : ''));
    var urlUnit = qs.get('unit') || (savedDraft && savedDraft.unit) || '';
    var urlCode = qs.get('code') || '';

    var initDraftPatch = {};
    var hasPatch = false;
    if (urlEngrave) { initDraftPatch.engraveText = String(urlEngrave).slice(0, 24); hasPatch = true; }
    if (isFinite(urlDimW) && urlDimW > 0) { initDraftPatch.wCm = round1(urlDimW); hasPatch = true; }
    if (isFinite(urlDimD) && urlDimD > 0) { initDraftPatch.dCm = round1(urlDimD); hasPatch = true; }
    if (isFinite(urlDimH) && urlDimH > 0) { initDraftPatch.hCm = round1(urlDimH); hasPatch = true; }
    if (urlUnit === 'in' || urlUnit === 'cm') { initDraftPatch.unit = urlUnit; hasPatch = true; }

    var resolved = mto.setActiveProduct(urlSlot || 0, hasPatch ? initDraftPatch : null, {
      market: currentMarket(),
      adminOverrides: readAdminOverrides(),
      forceResolve: true
    });
    renderAll(resolved);

    if (urlCode) {
      if (trackInput) trackInput.value = urlCode;
      lookupStatus(urlCode);
    }

    // React automatically to market switches (re-runs compliance filter e.g. US anti-dumping cabinet -> pantry rack)
    global.addEventListener('sv:market', function () {
      var nextMkt = currentMarket();
      mto.setActiveProduct(mto.activeSelection.index, null, {
        market: nextMkt,
        adminOverrides: readAdminOverrides(),
        forceResolve: true
      });
    });

    // Expose inspection hook for automated Playwright dynamic slot verification
    root._svMtoStudioApi = {
      setAdminOverrides: function (ov, marketOverride) {
        if (ov) {
          root.setAttribute('data-sv-slot-1', ov.mto_slot_1_sku || '');
          root.setAttribute('data-sv-slot-2', ov.mto_slot_2_sku || '');
          root.setAttribute('data-sv-slot-3', ov.mto_slot_3_sku || '');
          root.setAttribute('data-sv-slot-4', ov.mto_slot_4_sku || '');
        }
        return mto.setActiveProduct(mto.activeSelection.index, null, {
          market: marketOverride || currentMarket(),
          adminOverrides: readAdminOverrides(),
          forceResolve: true
        });
      },
      promote3D: promote3DStage,
      getStageHandle: function () { return stageHandle; },
      getSfx3Handle: function () { return sfx3Handle; },
      renderStatusResult: renderStatusResult
    };
  }

  function boot() {
    var nodes = document.querySelectorAll('[data-sv-module="sv_mto_studio_v02"]');
    for (var i = 0; i < nodes.length; i++) initStudio(nodes[i]);
  }

  if (document.readyState !== 'loading') boot();
  else document.addEventListener('DOMContentLoaded', boot);

  global.SVMtoStudio = { init: initStudio, boot: boot };
})(window);
