/* ============================================================================
 * Space Vanta — SV-Model-Space-Source v1.1 · Mechanism "mto-stage" (M-MTO)
 * Path: web/public/sv-model/space/mechanisms/sv-msp-mto-stage.js
 *
 * Homologous MTO mechanism (ORDER-MTO-P1P2-R3):
 *   - Vertical architectural framing (14-18 deg camera pitch, zero Box-style flat drop)
 *   - Constant 4-Corner Quadrant Square satellites (S1 TL / S2 TR / S3 BL / S4 BR)
 *     reusing SV_3D_CARD_BASE.glb (1 InstancedMesh Draw Call, 4 unique 4000K tiles)
 *   - Clean Left/Center UI: only minimal "<- Back to 1+4" capsule; zero redundant
 *     HTML card list and zero duplicate floating Overview CTA
 *   - 3-Beat Optical Workbench: Beat 1 laser curtain (t=0) -> Beat 2 rail cursor +
 *     2.4mm horizontal world-Y iso-slicing -> Beat 3 seam pulse & settle
 *   - Exclusive 7-Day Dispatch Mix-and-Match guest SV_MODEL_BUNDLE_B open-lid drop-in
 *     inside single WebGL2 context (never shown for Bespoke MTO)
 *   - Dual-track commercial UI & copy compliance (Research Processing Days 72h,
 *     7-Day Dispatch, US/CA kitchen_joinery tariff block, $0.00 deposit)
 * ============================================================================ */
(function (global) {
  'use strict';
  var pathname = (global.location && global.location.pathname) || '';
  if (/^(\/[a-z]{2,3}-[a-z]{2})?\/checkout(\/|$)/i.test(pathname)) return;

  function whenReady(cb) {
    if (global.SVModelSpaceSource) { cb(global.SVModelSpaceSource); return; }
    var n = 0;
    var t = setInterval(function () {
      if (global.SVModelSpaceSource || ++n > 200) {
        clearInterval(t);
        if (global.SVModelSpaceSource) cb(global.SVModelSpaceSource);
      }
    }, 25);
  }

  whenReady(function (SRC) {
    var I = SRC._internal;
    var esc = I.esc, isMobile = I.isMobile, PUBLIC_BASE = I.PUBLIC_BASE;

    var PRODUCTS = {
      P505: {
        key: 'P505', satIndex: 0, sku_id: '16078190337932942440441170', stage: 'stage2', track: 'dispatch',
        badge: 'MTO · Ships in 7d',
        title: 'Laser-Monogrammed Ceramic-Lined Tumbler', shortTitle: 'Engraved Tumbler',
        price_minor: 2200, fulfillment_type: 'mto_express',
        sample: 'sv-copy/samples/pool5-monogram-4000k.webp',
        heroRotDeg: [0, 0, 0], heroOffset: [0, 0, 0],
        dims: '88 × 88 × 142 mm · 380 mL',
        capability: 'Custom 0.2mm rotary laser engraving on brushed sleeve; zero-metallic interior taste transfer.',
        material: '316L Stainless Shell + Fired Porcelain Liner · CNAS Batch Verified',
        dispatch: 'Crafted & Handed to Carrier Within 7 Days (48h laser finishing, co-ships in DDP Bundle Box).'
      },
      P508: {
        key: 'P508', satIndex: 1, sku_id: '16078190337955927227031170', stage: 'stage2', track: 'dispatch',
        badge: 'MTO · Ships in 7d',
        title: 'Dehua Kiln-Change Ceramic Matcha & Whisk Set', shortTitle: 'Dehua Matcha Set',
        price_minor: 3600, fulfillment_type: 'mto_express',
        sample: 'sv-copy/samples/mto-matcha-4000k.webp',
        heroRotDeg: [0, 0, 0], heroOffset: [0, 0, 0],
        dims: '132 × 132 × 78 mm · 450 mL Bowl',
        capability: 'Matched kiln-glazed pouring chawan, sculpted bamboo chasen & ceramic holder with crest mark.',
        material: 'Dehua Kiln-Change Porcelain + Bamboo · Prop 65 & LFGB Tested',
        dispatch: 'Crafted & Handed to Carrier Within 7 Days (48h Kiln & Crest inspection, Bundle DDP ready).'
      },
      P504: {
        key: 'P504', satIndex: 2, sku_id: '16078190337925728237341170', stage: 'stage2', track: 'dispatch',
        badge: 'MTO · Ships in 7d',
        title: 'Quick-Dry Diatomite Stone Coffee Bar Mat', shortTitle: 'Diatomite Bar Mat',
        price_minor: 2200, fulfillment_type: 'mto_express',
        sample: 'sv-model/space/posters/mto-card-p504-4000k.webp',
        heroRotDeg: [76, 0, 0], heroOffset: [0, 0.052, -0.008], heroScale: [0.92, 0.92, 0.92],
        dims: '400 × 300 × 9 mm · Beveled',
        capability: 'Precision CNC-chamfered espresso drain channels & custom corner mark in high-porosity earth.',
        material: '100% Asbestos-Free Natural Diatomaceous Stone · CNAS Certified',
        dispatch: 'Crafted & Handed to Carrier Within 7 Days (48h chamfer & monogram, fits 30×40cm Bundle).'
      },
      CABINET: {
        key: 'CABINET', satIndex: 3, sku_id: 'mto-bespoke-cabinet', stage: 'stage3', track: 'bespoke', category: 'niche_cabinet',
        badge: 'Bespoke MTO · 72h Feasibility Research',
        title: 'Made-to-Measure Wall Niche Cabinet', shortTitle: 'Wall Niche Cabinet',
        price_minor: 0, fulfillment_type: 'mto_bespoke',
        sample: 'sv-model/space/posters/mto-card-cabinet-4000k.webp',
        heroRotDeg: [0, 0, 0], heroOffset: [0, 0, 0],
        dims: '600–2400 mm W × 250–600 mm D (50 mm step)',
        capability: 'Recessed alcove framing matched to wall aperture tolerances; adjustable internal shelf clearances.',
        material: 'Brushed 304/316L Architectural Frame + Sintered Backplane',
        dispatch: 'Standalone Ocean DDP · Zero charge now; engineering quote & CAD drawing after 72h research.'
      },
      CONSOLE: {
        key: 'CONSOLE', satIndex: 3, sku_id: 'mto-bespoke-console', stage: 'stage3', track: 'bespoke', category: 'sintered_console',
        badge: 'Bespoke MTO · 72h Feasibility Research',
        title: 'Sintered Stone Narrow Coffee Bar Console', shortTitle: 'Sintered Console',
        price_minor: 0, fulfillment_type: 'mto_bespoke',
        sample: 'sv-model/space/posters/mto-card-console-4000k.webp',
        heroRotDeg: [0, 0, 0], heroOffset: [0, 0, 0],
        dims: '600–2400 mm W × 250–600 mm D (50 mm step)',
        capability: 'Slim footprint espresso counter with cable pass-through & load-bearing gunmetal truss frame.',
        material: '12mm Zero-Porosity Sintered Slab + Matte Gunmetal Legs',
        dispatch: 'Standalone Ocean DDP · Zero charge now; load & duty research within 3 business days.'
      }
    };

    var STAGE_CFG = {
      stage1: { id: 'stage1', label: '1+4 Stage', ctx: 'tabletop-object', bg: 'rgb(233, 230, 224)' },
      stage2: { id: 'stage2', label: '7-Day Dispatch', ctx: 'express-custom', bg: 'rgb(243, 233, 220)' },
      stage3: { id: 'stage3', label: 'Bespoke MTO', ctx: 'bespoke-mto', bg: 'rgb(231, 236, 242)' }
    };

    var FAB_PALETTES = {
      'tabletop-object': { bodyTone: [0.902, 0.875, 0.835], wireColor: [0.305, 0.325, 0.365], wireStrength: 0.34, seamColor: [0.114, 0.420, 1.0] },
      'express-custom': { bodyTone: [0.945, 0.922, 0.888], wireColor: [0.310, 0.322, 0.348], wireStrength: 0.32, seamColor: [0.114, 0.420, 1.0] },
      'bespoke-mto': { bodyTone: [0.925, 0.882, 0.820], wireColor: [0.275, 0.320, 0.390], wireStrength: 0.40, seamColor: [0.114, 0.420, 1.0] }
    };

    var st = {
      formation: 'FORMATION_OVERVIEW',
      stage: 'stage1',
      heroKey: 'P505',
      lastDispatchKey: 'P505',
      lastBespokeKey: 'CABINET',
      tab: 'dispatch',
      mobileDrawerTab: 'specs',
      selectedSat: 0,
      flipped: Object.create(null),
      engraving: '',
      finish: 'gunmetal',
      widthMm: 1200,
      depthMm: 320,
      category: 'niche_cabinet',
      email: '',
      notes: '',
      ratchetCount: 0,
      lastWidthBucket: Math.floor(1200 / 50),
      lastDepthBucket: Math.floor(320 / 50),
      notice: '',
      quoteResult: null,
      lastAddedSkus: null,
      undoTimer: null,
      mountedHeroKey: '',
      fabPhase: 'overview',
      fabCutY: 1.0,
      fabGen: 0,
      fabRaf: 0,
      beat1Raf: 0,
      fabTimer: 0,
      settleTimer: 0,
      engraveTimer: 0,
      bundleTimer1: 0,
      bundleTimer2: 0,
      bundleOpenTimer: 0,
      t1Timers: [],
      bundleGen: 0,
      bundleDropInCount: 0,
      bundleDropInActive: false,
      standbyFolded: false,
      holdBundleDropIn: false,
      phasesObserved: [],
      beatsObserved: [],
      invitePulseTriggered: false,
      workbenchEnteredCount: 0,
      workbenchResetCount: 0,
      networkDelayMs: 0,
      holdMidSinterCut: null
    };

    function store() { return global.SVEcoStore || null; }
    function port() { return global.SVModelDataPort || null; }
    function market() {
      var s = store();
      return String((s && s.getState().market) || 'en-us').toLowerCase();
    }
    function money(minor) {
      var s = store();
      return s ? s.formatMoney(Number(minor || 0), market()) : '$' + (Number(minor || 0) / 100).toFixed(2);
    }
    function summary() {
      var s = store();
      return s ? s.getBoxSummary() : { count: 0, discount_percent: 0, formatted_total: '$0.00' };
    }
    function heroDef() { return PRODUCTS[st.heroKey] || PRODUCTS.P505; }
    function isTariffBlocked() {
      var m = market();
      return st.stage === 'stage3' && st.category === 'kitchen_joinery' && (m === 'en-us' || m === 'en-ca');
    }

    function heroScaleForCurrentProduct() {
      if (st.stage === 'stage3') {
        return [
          Math.max(0.58, Math.min(1.55, st.widthMm / 1200)),
          1.0,
          Math.max(0.65, Math.min(1.55, st.depthMm / 320))
        ];
      }
      return [1.0, 1.0, 1.0];
    }

    function applyHeroTransformForProduct(r, instant) {
      if (!r || typeof r.setHeroTransform !== 'function') return;
      var def = heroDef();
      var baseSc = def.heroScale || [1.0, 1.0, 1.0];
      var trSc = heroScaleForCurrentProduct();
      r.setHeroTransform({
        rotDeg: def.heroRotDeg || [0, 0, 0],
        offset: def.heroOffset || [0, 0, 0],
        scale: [baseSc[0] * trSc[0], baseSc[1] * trSc[1], baseSc[2] * trSc[2]]
      }, !!instant);
    }

    function cdnAsset(p) {
      return (typeof global.__svResolveCdnAsset === 'function') ? global.__svResolveCdnAsset(p) : (PUBLIC_BASE + String(p || '').replace(/^\/+/, ''));
    }

    function satCardsForCurrentState() {
      var p = port();
      var mk = function (prod, id, fbRel, title, sens, batch) {
        var it = p && p.getItemById ? p.getItemById(id) : null;
        var resolvedUrl = cdnAsset(fbRel);
        var item = Object.assign({
          sku_id: id, title: title, subtitle_sensory: sens, lab_batch_id: batch, is_food: false, clean_override_url: resolvedUrl
        }, it || {}, { clean_override_url: resolvedUrl });
        var url = resolvedUrl;
        return { sku: id, key: prod.key, primaryUrl: url, fallbackUrl: url, item: item, flipped: !!st.flipped[id] };
      };
      var s1 = mk(PRODUCTS.P505, PRODUCTS.P505.sku_id, PRODUCTS.P505.sample, PRODUCTS.P505.title, PRODUCTS.P505.material, 'CNAS-P505-26');
      var s2 = mk(PRODUCTS.P508, PRODUCTS.P508.sku_id, PRODUCTS.P508.sample, PRODUCTS.P508.title, PRODUCTS.P508.material, 'PONY-P508-26');
      var s3 = mk(PRODUCTS.P504, PRODUCTS.P504.sku_id, PRODUCTS.P504.sample, PRODUCTS.P504.title, PRODUCTS.P504.material, 'CNAS-P504-26');
      var bespProd = st.heroKey === 'CONSOLE' ? PRODUCTS.CONSOLE : PRODUCTS.CABINET;
      var s4 = mk(bespProd, bespProd.sku_id, bespProd.sample, bespProd.title, bespProd.material, 'ENG-CAD-72H');
      return [s1, s2, s3, s4];
    }

    function pulseStageInvite(r, on) {
      if (!r || typeof r.setFabricationShaderState !== 'function') return false;
      if (on) {
        st.invitePulseTriggered = true;
        r.setFabricationShaderState({
          showCage: false,
          mode: 'settled',
          cutY: 1.0,
          invitePulse: 0.85,
          invitePulseAnim: !I.reducedMotion()
        });
        if (typeof r.setGlowBase === 'function') r.setGlowBase(0.24);
        if (!I.reducedMotion() && typeof r.triggerCrestSweep === 'function') r.triggerCrestSweep();
      } else {
        r.setFabricationShaderState({ invitePulse: 0.0, invitePulseAnim: false });
        if (typeof r.setGlowBase === 'function') r.setGlowBase(0);
      }
      return true;
    }

    function clearT1Timers() {
      while (st.t1Timers.length) clearTimeout(st.t1Timers.pop());
    }

    function applyFormationPoses(r, profile, instant, isAmbient, ratcheting) {
      if (!r || typeof r.setNodePose !== 'function') return;
      clearT1Timers();
      var spec = { zeta: 0.92, omega_rad_s: 12.8, instant: !!instant };
      var mob = isMobile();

      if (st.formation === 'FORMATION_OVERVIEW') {
        r.setCardSelected && r.setCardSelected(-1);
        st.standbyFolded = false;
        r.setNodePose('CENTER_PEDESTAL', { pos: [0.0, 0.0, 0.0], rotDeg: [0, 0, 0], scale: [1.0, 1.0, 1.0] }, spec);
        r.setNodePose('HOLO_WORKBENCH_PLATE', { pos: [0.0, 0.0135, 0.0], rotDeg: [0, 0, 0], scale: [1.0, 1.0, 1.0] }, spec);
        r.setNodePose('STANDBY_HINGE', { visible: true, pos: [0.0, 0.0145, 0.0], rotDeg: [0, 0, 0], scale: [1.0, 1.0, 1.0] }, spec);
        r.setNodePose('RAIL_COL_L', { visible: true, pos: [-0.103, 0.0165, -0.008], rotDeg: [0, 0, 0], scale: [1.0, 1.0, 1.0] }, spec);
        r.setNodePose('RAIL_COL_R', { visible: true, pos: [0.103, 0.0165, -0.008], rotDeg: [0, 0, 0], scale: [1.0, 1.0, 1.0] }, spec);
        r.setNodePose('RAIL_CURSOR_L', { visible: false, pos: [-0.103, 0.0215, -0.008], rotDeg: [0, 0, 0], scale: [0.01, 0.01, 0.01] }, spec);
        r.setNodePose('RAIL_CURSOR_R', { visible: false, pos: [0.103, 0.0215, -0.008], rotDeg: [0, 0, 0], scale: [0.01, 0.01, 0.01] }, spec);
        ['CALIPER_01', 'CALIPER_02', 'CALIPER_03', 'CALIPER_04', 'RULER_ARM_X', 'RULER_ARM_Z'].forEach(function (cnm) {
          r.setNodePose(cnm, { visible: false, pos: [0, -0.03, 0], rotDeg: [0, 0, 0], scale: [0.01, 0.01, 0.01] }, spec);
        });

        /* Dual-end upright Quadrant Square; P1 §3 Mobile Overview [0.78, 0.84], Center [44%, 48%], Sat [56, 64]px */
        var ox = mob ? 0.171 : 0.184;
        var oyT = mob ? 0.138 : 0.148;
        var oyB = mob ? 0.016 : 0.012;
        var oSc = mob ? 1.055 : 0.90;
        var oYaw = mob ? 4 : 10;
        r.setNodePose('SAT_WING_01', { pos: [-ox, oyT, 0.012], rotDeg: [80, oYaw, 0], scale: [oSc, oSc, oSc] }, spec);
        r.setNodePose('SAT_WING_02', { pos: [ox, oyT, 0.012], rotDeg: [80, -oYaw, 0], scale: [oSc, oSc, oSc] }, spec);
        r.setNodePose('SAT_WING_03', { pos: [-ox, oyB, 0.020], rotDeg: [78, oYaw, 0], scale: [oSc, oSc, oSc] }, spec);
        r.setNodePose('SAT_WING_04', { pos: [ox, oyB, 0.020], rotDeg: [78, -oYaw, 0], scale: [oSc, oSc, oSc] }, spec);

        r.setBlueprintGrid({ visible: false });
        if (typeof r.setCameraFraming === 'function') {
          var obx = mob ? 0.190 : 0.216;
          r.setCameraFraming({
            box: [[-obx, 0, -0.08], [obx, 0, -0.08], [-obx, 0, 0.08], [obx, 0, 0.08], [-obx, 0.185, 0.08], [obx, 0.185, 0.08], [-obx, 0.185, -0.08], [obx, 0.185, -0.08]],
            desktopFitPct: isAmbient ? 0.50 : 0.90,
            fitHeightPct: isAmbient ? 0.86 : 0.90,
            centerBiasX: 0,
            centerBiasY: 0.03,
            mobileFitPct: 0.825,
            mobileFitHeightPct: 0.84,
            instant: !!instant
          });
        }
        return;
      }

      /* FORMATION_WORKBENCH: P2 T1 420ms staggered rigid-body choreography + FIX-V01 groove calipers */
      r.setCardSelected && r.setCardSelected(st.selectedSat);
      var turnDeg = (st.stage === 'stage2' && st.engraving) ? 6 : 0;
      var pedSx = st.stage === 'stage3' ? 1.08 : 1.0;
      var pedSz = st.stage === 'stage3' ? 1.06 : 1.0;
      var useStagger = !instant && !I.reducedMotion();

      r.setNodePose('CENTER_PEDESTAL', { pos: [0.0, 0.0, 0.0], rotDeg: [0, turnDeg, 0], scale: [pedSx, 1.0, pedSz] }, spec);
      r.setNodePose('HOLO_WORKBENCH_PLATE', { pos: [0.0, 0.0135, 0.0], rotDeg: [0, turnDeg, 0], scale: [pedSx, 1.0, pedSz] }, spec);
      /* FIX-R32-01: Compressed fold inside pedestal depth (0-250ms), then visible=false so STANDBY_RELIEF_CORE never pokes out behind/under hero */
      if (useStagger && !st.standbyFolded) {
        r.setNodePose('STANDBY_HINGE', { visible: true, pos: [0.0, 0.002, 0.022], rotDeg: [-68, 0, 0], scale: [0.96, 0.34, 0.08] }, { zeta: 0.92, omega_rad_s: 19.0 });
        st.t1Timers.push(setTimeout(function () {
          st.standbyFolded = true;
          r.setNodePose('STANDBY_HINGE', { visible: false, pos: [0.0, -0.05, 0.0], rotDeg: [-80, 0, 0], scale: [0, 0, 0] }, { instant: true });
        }, 250));
      } else {
        st.standbyFolded = true;
        r.setNodePose('STANDBY_HINGE', { visible: false, pos: [0.0, -0.05, 0.0], rotDeg: [-80, 0, 0], scale: [0, 0, 0] }, { instant: true });
      }

      var railX = st.stage === 'stage3' ? 0.105 : 0.103;
      var wf = Math.max(0, Math.min(1, (st.widthMm - 600) / 1800));
      var df = Math.max(0, Math.min(1, (st.depthMm - 250) / 350));
      var trackBCursorY = st.stage === 'stage3' ? (0.0215 + wf * 0.055 + df * 0.025) : 0.0215;
      var applyRails = function () {
        r.setNodePose('RAIL_COL_L', { visible: true, pos: [-railX, 0.0165, -0.008], rotDeg: [0, 0, 0], scale: [1.0, 1.0, 1.0] }, spec);
        r.setNodePose('RAIL_COL_R', { visible: true, pos: [railX, 0.0165, -0.008], rotDeg: [0, 0, 0], scale: [1.0, 1.0, 1.0] }, spec);
        if (st.fabPhase !== 'phase_b_sintering' && st.fabPhase !== 'phase_a_cage') {
          var showCur = !st.bundleDropInActive;
          r.setNodePose('RAIL_CURSOR_L', { visible: showCur, pos: [-railX, trackBCursorY, -0.008], rotDeg: [0, 0, 0], scale: showCur ? [1.0, 1.0, 1.0] : [0, 0, 0] }, spec);
          r.setNodePose('RAIL_CURSOR_R', { visible: showCur, pos: [railX, trackBCursorY, -0.008], rotDeg: [0, 0, 0], scale: showCur ? [1.0, 1.0, 1.0] : [0, 0, 0] }, spec);
        }
      };

      /* Quadrant Square outward expansion + active +18mm forward push (T1 120-420ms) */
      var wx = mob ? 0.172 : (st.stage === 'stage3' ? 0.198 : 0.184);
      var wyT = mob ? 0.140 : (st.stage === 'stage3' ? 0.166 : 0.156);
      var wyB = mob ? 0.014 : 0.010;
      var wSc = mob ? 1.055 : (st.stage === 'stage3' ? 0.84 : 0.86);
      var wYaw = mob ? 4 : 10;
      var baseCoords = [
        [-wx, wyT, 0.004, 80, wYaw],
        [wx, wyT, 0.004, 80, -wYaw],
        [-wx, wyB, 0.014, 78, wYaw],
        [wx, wyB, 0.014, 78, -wYaw]
      ];
      var applyWings = function () {
        for (var wi = 0; wi < 4; wi++) {
          var cP = baseCoords[wi];
          var activeBoostZ = (st.selectedSat === wi) ? 0.018 : 0.0;
          var activeScale = (st.selectedSat === wi) ? (mob ? wSc * 1.02 : wSc * 1.04) : wSc;
          r.setNodePose('SAT_WING_0' + (wi + 1), {
            pos: [cP[0], cP[1], cP[2] + activeBoostZ],
            rotDeg: [cP[3], cP[4], 0],
            scale: [activeScale, activeScale, activeScale]
          }, spec);
        }
      };
      if (useStagger) {
        st.t1Timers.push(setTimeout(applyRails, 80));
        st.t1Timers.push(setTimeout(applyWings, 120));
      } else {
        applyRails();
        applyWings();
      }

      if (st.stage === 'stage3') {
        /* FIX-V01: Grooved sliders travel strictly inside pedestal bounds (<= +-94mm X, +-76mm Z) with 90ms damping */
        var calSpec = { zeta: 0.92, omega_rad_s: ratcheting ? 66 : 28, instant: !!instant && (!ratcheting || I.reducedMotion()) };
        var cx = 0.074 + wf * 0.020;
        var cz = 0.058 + df * 0.018;
        r.setNodePose('CALIPER_01', { visible: true, pos: [-cx, 0.018, -cz], rotDeg: [0, 0, 0], scale: [1.0, 1.0, 1.0] }, calSpec);
        r.setNodePose('CALIPER_02', { visible: true, pos: [cx, 0.018, -cz], rotDeg: [0, 0, 0], scale: [1.0, 1.0, 1.0] }, calSpec);
        r.setNodePose('CALIPER_03', { visible: true, pos: [-cx, 0.018, cz], rotDeg: [0, 0, 0], scale: [1.0, 1.0, 1.0] }, calSpec);
        r.setNodePose('CALIPER_04', { visible: true, pos: [cx, 0.018, cz], rotDeg: [0, 0, 0], scale: [1.0, 1.0, 1.0] }, calSpec);
        r.setNodePose('RULER_ARM_X', { visible: true, pos: [0, 0.0164, 0], rotDeg: [0, 0, 0], scale: [cx / 0.088, 1, 1] }, calSpec);
        r.setNodePose('RULER_ARM_Z', { visible: true, pos: [0, 0.0164, 0], rotDeg: [0, 0, 0], scale: [1, 1, cz / 0.072] }, calSpec);
        if (st.fabPhase !== 'phase_b_sintering' && st.fabPhase !== 'phase_a_cage' && !st.bundleDropInActive) {
          r.setNodePose('RAIL_CURSOR_L', { visible: true, pos: [-railX, trackBCursorY, -0.008], rotDeg: [0, 0, 0], scale: [1.0, 1.0, 1.0] }, calSpec);
          r.setNodePose('RAIL_CURSOR_R', { visible: true, pos: [railX, trackBCursorY, -0.008], rotDeg: [0, 0, 0], scale: [1.0, 1.0, 1.0] }, calSpec);
        }
        r.setBlueprintGrid({ visible: true, widthMm: st.widthMm, depthMm: st.depthMm });
      } else {
        ['CALIPER_01', 'CALIPER_02', 'CALIPER_03', 'CALIPER_04', 'RULER_ARM_X', 'RULER_ARM_Z'].forEach(function (cnm) {
          r.setNodePose(cnm, { visible: false, pos: [0, -0.03, 0], rotDeg: [0, 0, 0], scale: [0.01, 0.01, 0.01] }, spec);
        });
        r.setBlueprintGrid({ visible: false });
      }

      applyHeroTransformForProduct(r, instant);

      if (typeof r.setCameraFraming === 'function') {
        var bx = mob ? 0.190 : (st.stage === 'stage3' ? 0.232 : 0.214);
        r.setCameraFraming({
          box: [[-bx, 0, -0.09], [bx, 0, -0.09], [-bx, 0, 0.09], [bx, 0, 0.09], [-bx, 0.195, 0.09], [bx, 0.195, 0.09], [-bx, 0.195, -0.09], [bx, 0.195, -0.09]],
          desktopFitPct: st.stage === 'stage3' ? 0.72 : 0.74,
          fitHeightPct: 0.90,
          centerBiasX: mob ? 0 : -0.22,
          centerBiasY: 0.02,
          mobileFitPct: 0.825,
          mobileFitHeightPct: 0.84,
          instant: !!instant
        });
      }
    }

    function clearGuestBundleCeremony(space) {
      st.bundleGen++;
      st.bundleDropInActive = false;
      if (space && space.layer) space.layer.removeAttribute('data-sv-mto-cameo');
      if (st.bundleTimer1) { clearTimeout(st.bundleTimer1); st.bundleTimer1 = 0; }
      if (st.bundleTimer2) { clearTimeout(st.bundleTimer2); st.bundleTimer2 = 0; }
      if (st.bundleOpenTimer) { clearTimeout(st.bundleOpenTimer); st.bundleOpenTimer = 0; }
      var r = space && space.renderer;
      if (r && typeof r.disposeGuestContainer === 'function') r.disposeGuestContainer();
    }

    function resolveGuestBundleUrl(space) {
      var prof = (space && space.profile) || (space && space.assets && space.assets.profile) || {};
      var guest = prof.guest_bundle_container || {};
      var lod = isMobile() ? 'lod1' : 'lod0';
      var dnaEl = document.querySelector('[data-sv-dna]');
      var modelsBase = (dnaEl && dnaEl.dataset && dnaEl.dataset.modelsBase) ? String(dnaEl.dataset.modelsBase).trim() : '';
      if (modelsBase && modelsBase.slice(-1) !== '/') modelsBase += '/';
      var key = (guest.lod_keys && guest.lod_keys[lod]) || 'sv-model/assets/bundle/B/v2/lod0/SV_MODEL_BUNDLE_B.glb';
      var h = (global.location && global.location.hostname) || '';
      var isLocal = h === 'localhost' || h === '127.0.0.1' || h === '[::1]';
      var path = modelsBase
        ? (modelsBase + key)
        : (isLocal && guest.local_dev_paths && guest.local_dev_paths[lod]
          ? guest.local_dev_paths[lod]
          : ('https://assets.spacevanta.com/' + key));
      var sha = (guest.lod_sha256 && guest.lod_sha256[lod]) || '';
      return { url: path, sha256: sha, hingeName: guest.hinge_name || 'LID_HINGE' };
    }

    function triggerBundleDropInCeremony(space) {
      if (st.stage !== 'stage2') return Promise.resolve({ ok: false, reason: 'BESPOKE_NO_BUNDLE_BOX' });
      var r = space && space.renderer;
      if (!r || typeof r.mountGuestContainer !== 'function') return Promise.resolve({ ok: false });
      var tier = space && space.tier ? space.tier : 'r3';
      var rStats = r.getStats ? r.getStats() : {};
      if (tier === 'r1' || I.reducedMotion() || rStats.breaker === 'L2') {
        return Promise.resolve({ ok: true, tier: tier, skipped3dCameo: true });
      }
      clearGuestBundleCeremony(space);
      var bGen = st.bundleGen;
      st.bundleDropInCount++;
      st.bundleDropInActive = true;
      if (space && space.layer) space.layer.setAttribute('data-sv-mto-cameo', 'active');
      var info = resolveGuestBundleUrl(space);
      var spec = { zeta: 0.92, omega_rad_s: 12.8, instant: !!I.reducedMotion() };

      r.setNodePose('CENTER_PEDESTAL', { pos: [-0.088, 0.0, 0.0], rotDeg: [0, 8, 0], scale: [0.88, 0.88, 0.88] }, spec);
      r.setNodePose('HOLO_WORKBENCH_PLATE', { pos: [-0.088, 0.0135, 0.0], rotDeg: [0, 8, 0], scale: [0.88, 0.88, 0.88] }, spec);
      r.setNodePose('RAIL_COL_L', { visible: true, pos: [-0.178, 0.0165, -0.008], rotDeg: [0, 0, 0], scale: [0.88, 0.88, 0.88] }, spec);
      r.setNodePose('RAIL_COL_R', { visible: true, pos: [0.002, 0.0165, -0.008], rotDeg: [0, 0, 0], scale: [0.88, 0.88, 0.88] }, spec);
      /* FIX-R32-01 & FIX-R32-02: Hide standby monolith, rail cursors, calipers & ruler arms during T4 Bundle Cameo so well & SLOT_01 stay spotless */
      st.standbyFolded = true;
      ['STANDBY_HINGE', 'RAIL_CURSOR_L', 'RAIL_CURSOR_R', 'CALIPER_01', 'CALIPER_02', 'CALIPER_03', 'CALIPER_04', 'RULER_ARM_X', 'RULER_ARM_Z'].forEach(function (hnm) {
        r.setNodePose(hnm, { visible: false, pos: [0, -0.05, 0], rotDeg: [0, 0, 0], scale: [0, 0, 0] }, { instant: true });
      });

      return r.mountGuestContainer({
        modelUrl: info.url,
        expectedSha256: info.sha256,
        hingeName: info.hingeName,
        visible: true,
        instant: true,
        state: {
          visible: true,
          pos: [0.148, 0.0, 0.025],
          rotDeg: [6, -16, 0],
          scale: 0.68,
          lidDeg: 12,
          guideVisible: false,
          guideFrom: [-0.088, 0.112, 0.01],
          guideTo: [0.148, 0.036, 0.056]
        }
      }).then(function (res) {
        if (!res || !res.ok || bGen !== st.bundleGen || st.stage !== 'stage2') return res;
        /* FIX-T02: Hide tucked cards (scale < 0.03 skipped cleanly) so cameo drawCalls <= 8 */
        r.setNodePose('SAT_WING_01', { pos: [-0.315, 0.165, -0.02], rotDeg: [80, 14, 0], scale: [0.01, 0.01, 0.01] }, { instant: true });
        r.setNodePose('SAT_WING_02', { pos: [0.315, 0.165, -0.02], rotDeg: [80, -14, 0], scale: [0.01, 0.01, 0.01] }, { instant: true });
        r.setNodePose('SAT_WING_03', { pos: [-0.315, 0.020, -0.02], rotDeg: [78, 14, 0], scale: [0.01, 0.01, 0.01] }, { instant: true });
        r.setNodePose('SAT_WING_04', { pos: [0.315, 0.020, -0.02], rotDeg: [78, -14, 0], scale: [0.01, 0.01, 0.01] }, { instant: true });
        var openLidAndRibbon = function () {
          if (bGen !== st.bundleGen) return;
          r.setGuestContainerState({
            visible: true,
            pos: [0.148, 0.0, 0.025],
            rotDeg: [6, -16, 0],
            scale: 0.68,
            lidDeg: tier === 'r2' ? 12 : 72,
            guideVisible: tier === 'r3',
            guideFrom: [-0.088, 0.112, 0.01],
            guideTo: [0.148, 0.038, 0.058]
          }, false);
          r.setHeroTransform({
            rotDeg: [0, -12, 0],
            offset: [0.225, 0.068, 0.025],
            scale: [0.46, 0.46, 0.46]
          }, false);
          if (tier === 'r3' && typeof r.sealCeremony === 'function') r.sealCeremony();
        };
        if (st.holdBundleDropIn) {
          openLidAndRibbon();
        } else {
          st.bundleOpenTimer = setTimeout(openLidAndRibbon, 320);
          st.bundleTimer1 = setTimeout(function () {
            if (bGen !== st.bundleGen) return;
            r.setGuestContainerState({ lidDeg: 12, guideVisible: false }, false);
            r.setHeroTransform({
              rotDeg: [0, -12, 0],
              offset: [0.225, 0.018, 0.025],
              scale: [0.40, 0.40, 0.40]
            }, false);
          }, 920);
          st.bundleTimer2 = setTimeout(function () {
            if (bGen !== st.bundleGen) return;
            clearGuestBundleCeremony(space);
            applyFormationPoses(r, space.profile, false);
          }, 1280);
        }
        return { ok: true, guestVisible: true, lidDeg: 72 };
      }).catch(function () {
        st.bundleDropInActive = false;
        if (space && space.layer) space.layer.removeAttribute('data-sv-mto-cameo');
        return { ok: false };
      });
    }

    function cancelFabrication(space) {
      st.fabGen++;
      if (st.fabRaf && global.cancelAnimationFrame) {
        global.cancelAnimationFrame(st.fabRaf);
        st.fabRaf = 0;
      }
      if (st.beat1Raf && global.cancelAnimationFrame) {
        global.cancelAnimationFrame(st.beat1Raf);
        st.beat1Raf = 0;
      }
      if (st.fabTimer) { clearTimeout(st.fabTimer); st.fabTimer = 0; }
      if (st.settleTimer) { clearTimeout(st.settleTimer); st.settleTimer = 0; }
      if (st.engraveTimer) { clearTimeout(st.engraveTimer); st.engraveTimer = 0; }
      var r = space && space.renderer;
      if (r && typeof r.abortHeroLoad === 'function') r.abortHeroLoad();
    }

    function cubicBezierEase(x1, y1, x2, y2, t) {
      if (t <= 0) return 0;
      if (t >= 1) return 1;
      var u = t;
      for (var i = 0; i < 4; i++) {
        var mt = 1 - u;
        var xu = 3 * mt * mt * u * x1 + 3 * mt * u * u * x2 + u * u * u;
        var dx = 3 * mt * mt * x1 + 6 * mt * u * (x2 - x1) + 3 * u * u * (1 - x2);
        if (Math.abs(dx) < 1e-4) break;
        u = Math.max(0, Math.min(1, u - (xu - t) / dx));
      }
      var m = 1 - u;
      return 3 * m * m * u * y1 + 3 * m * u * u * y2 + u * u * u;
    }

    function recordBeatAndPhase(layer, phase, beat) {
      st.fabPhase = phase;
      if (layer) {
        layer.setAttribute('data-sv-fab-phase', phase);
        if (beat) layer.setAttribute('data-sv-fab-beat', beat);
      }
      if (phase && st.phasesObserved.indexOf(phase) === -1) st.phasesObserved.push(phase);
      if (beat && st.beatsObserved.indexOf(beat) === -1) st.beatsObserved.push(beat);
    }

    function heroKeyForLod(space) {
      var lod = (space && space.assets && space.assets.lod) || (isMobile() ? 'lod1' : 'lod0');
      return st.heroKey + '_' + lod;
    }

    function startHeroFabrication(space, heroKey, opts) {
      opts = opts || {};
      var r = space && space.renderer;
      if (!r) return Promise.resolve({ ok: false });
      cancelFabrication(space);
      var gen = st.fabGen;

      var sc = STAGE_CFG[st.stage] || STAGE_CFG.stage2;
      var pal = FAB_PALETTES[sc.ctx] || FAB_PALETTES['express-custom'];
      var hKey = heroKey + '_' + ((space.assets && space.assets.lod) || (isMobile() ? 'lod1' : 'lod0'));
      var tier = (space && space.tier) || 'r3';
      var rStats = r.getStats ? r.getStats() : {};
      var skipAnim = !!opts.instant || I.reducedMotion() || rStats.breaker === 'L2' || tier === 'r1';
      var railX = st.stage === 'stage3' ? 0.105 : 0.103;

      if (skipAnim) {
        st.mountedHeroKey = hKey;
        return r.mountHeroMesh({ heroKey: hKey, heroId: heroKey, instant: true }).then(function (res) {
          if (gen !== st.fabGen || !res || !res.ok) return res;
          applyHeroTransformForProduct(r, true);
          r.setFabricationShaderState({
            mode: 'settled',
            cutY: 1.0,
            showCage: false,
            singleRingOnly: false,
            crossLaserAlpha: 0,
            invitePulseAnim: false,
            invitePulse: 0,
            bodyTone: pal.bodyTone,
            wireColor: pal.wireColor,
            wireStrength: pal.wireStrength,
            seamColor: pal.seamColor
          });
          recordBeatAndPhase(space.layer, 'settled', 'settled');
          updateStatusDom(space);
          return res;
        }).catch(function () { return { ok: false }; });
      }

      /* P2 T2 Beat 1 (>=240ms): Optical well concentric rings + rail cursor pre-scan (0->0.72->0) */
      recordBeatAndPhase(space.layer, 'phase_a_cage', 'beat1_rail_curtain');
      st.fabCutY = 0.0;
      var singleRingOnly = tier === 'r2' || rStats.breaker === 'L1';
      r.setNodePose('RAIL_CURSOR_L', { visible: true, pos: [-railX, 0.0215, -0.008], rotDeg: [0, 0, 0], scale: [1.0, 1.0, 1.0] }, { instant: true });
      r.setNodePose('RAIL_CURSOR_R', { visible: true, pos: [railX, 0.0215, -0.008], rotDeg: [0, 0, 0], scale: [1.0, 1.0, 1.0] }, { instant: true });
      r.setFabricationShaderState({
        mode: 'phase_b_sintering',
        cutY: 0.0,
        showCage: tier !== 'r2',
        singleRingOnly: singleRingOnly,
        crossLaserAlpha: tier !== 'r1' ? 1.0 : 0.0,
        scanPhase: 0,
        invitePulseAnim: false,
        invitePulse: 0,
        bodyTone: pal.bodyTone,
        wireColor: pal.wireColor,
        wireStrength: pal.wireStrength,
        seamColor: pal.seamColor
      });
      updateStatusDom(space);

      var minCageMs = (tier === 'r2' ? 160 : 240) + Number(st.networkDelayMs || 0);
      var t0A = performance.now();
      function tickBeat1(nowTs) {
        if (gen !== st.fabGen || st.fabPhase !== 'phase_a_cage') {
          st.beat1Raf = 0;
          return;
        }
        var p = Math.min(1, (nowTs - t0A) / Math.max(120, minCageMs));
        var sweep = Math.sin(p * Math.PI) * 0.72;
        var scanY = 0.0215 + sweep * 0.125;
        r.setNodePose('RAIL_CURSOR_L', { visible: true, pos: [-railX, scanY, -0.008], rotDeg: [0, 0, 0], scale: [1.0, 1.0, 1.0] }, { instant: true });
        r.setNodePose('RAIL_CURSOR_R', { visible: true, pos: [railX, scanY, -0.008], rotDeg: [0, 0, 0], scale: [1.0, 1.0, 1.0] }, { instant: true });
        if (p < 1) {
          st.beat1Raf = global.requestAnimationFrame(tickBeat1);
        } else {
          st.beat1Raf = 0;
        }
      }
      if (global.requestAnimationFrame) st.beat1Raf = global.requestAnimationFrame(tickBeat1);

      var heroReady = false;
      var minElapsed = false;

      function tryBeginBeat2() {
        if (gen !== st.fabGen || !heroReady || !minElapsed) return;
        if (st.beat1Raf && global.cancelAnimationFrame) {
          global.cancelAnimationFrame(st.beat1Raf);
          st.beat1Raf = 0;
        }
        /* FIX-R32-01: Force STANDBY_RELIEF_CORE hidden before Beat 2 slicing starts */
        st.standbyFolded = true;
        r.setNodePose('STANDBY_HINGE', { visible: false, pos: [0.0, -0.05, 0.0], rotDeg: [-80, 0, 0], scale: [0, 0, 0] }, { instant: true });
        recordBeatAndPhase(space.layer, 'phase_b_sintering', 'beat2_iso_slicing');
        r.setFabricationShaderState({ showCage: false, singleRingOnly: false, crossLaserAlpha: tier !== 'r1' ? 1.0 : 0.0, mode: 'phase_b_sintering', cutY: 0.02 });
        updateStatusDom(space);

        var t0B = performance.now();
        var durB = tier === 'r2' ? 560 : 820;
        function tick(nowTs) {
          if (gen !== st.fabGen) return;
          var rawP = Math.max(0, Math.min(1, (nowTs - t0B) / durB));
          var eased = cubicBezierEase(0.22, 1, 0.36, 1, rawP);
          var cutVal = st.holdMidSinterCut !== null ? Number(st.holdMidSinterCut) : (0.02 + eased * 0.99);
          st.fabCutY = cutVal;
          var railY = 0.0215 + Math.max(0, Math.min(1, cutVal)) * 0.120;
          r.setNodePose('RAIL_CURSOR_L', { visible: true, pos: [-railX, railY, -0.008], rotDeg: [0, 0, 0], scale: [1.0, 1.0, 1.0] }, { instant: true });
          r.setNodePose('RAIL_CURSOR_R', { visible: true, pos: [railX, railY, -0.008], rotDeg: [0, 0, 0], scale: [1.0, 1.0, 1.0] }, { instant: true });
          r.setFabricationShaderState({
            showCage: false,
            singleRingOnly: false,
            crossLaserAlpha: tier !== 'r1' ? 1.0 : 0.0,
            mode: 'phase_b_sintering',
            cutY: cutVal,
            scanPhase: (nowTs - t0B) / 420
          });
          if (st.holdMidSinterCut !== null) {
            t0B = nowTs - durB * 0.52;
            st.fabRaf = global.requestAnimationFrame(tick);
            return;
          }
          if (rawP < 1) {
            st.fabRaf = global.requestAnimationFrame(tick);
          } else {
            st.fabRaf = 0;
            /* Beat 3 (380ms): 140ms cross-laser fade, crest sweep, +7deg -> 0deg gentle nod settle (skipped on r2 / L1) */
            recordBeatAndPhase(space.layer, 'beat3_settle_pulse', 'beat3_settle_pulse');
            var wfS = Math.max(0, Math.min(1, (st.widthMm - 600) / 1800));
            var dfS = Math.max(0, Math.min(1, (st.depthMm - 250) / 350));
            var restCursorY = st.stage === 'stage3' ? (0.0215 + wfS * 0.055 + dfS * 0.025) : 0.0215;
            r.setNodePose('RAIL_CURSOR_L', { visible: true, pos: [-railX, restCursorY, -0.008], rotDeg: [0, 0, 0], scale: [1.0, 1.0, 1.0] }, { zeta: 0.92, omega_rad_s: 12.8 });
            r.setNodePose('RAIL_CURSOR_R', { visible: true, pos: [railX, restCursorY, -0.008], rotDeg: [0, 0, 0], scale: [1.0, 1.0, 1.0] }, { zeta: 0.92, omega_rad_s: 12.8 });
            var finalYaw = (st.stage === 'stage2' && st.engraving) ? 6 : 0;
            var pedScale = [st.stage === 'stage3' ? 1.08 : 1.0, 1.0, st.stage === 'stage3' ? 1.06 : 1.0];
            if (!singleRingOnly) {
              r.setNodePose('CENTER_PEDESTAL', { pos: [0, 0, 0], rotDeg: [0, 7, 0], scale: pedScale }, { zeta: 0.92, omega_rad_s: 18.0 });
            } else {
              r.setNodePose('CENTER_PEDESTAL', { pos: [0, 0, 0], rotDeg: [0, finalYaw, 0], scale: pedScale }, { zeta: 0.92, omega_rad_s: 18.0 });
            }
            r.setGlowBase(0.24);
            r.triggerCrestSweep();
            updateStatusDom(space);
            var tFade0 = performance.now();
            function tickFade(nowTs) {
              if (gen !== st.fabGen) return;
              var fp = Math.min(1, (nowTs - tFade0) / 140);
              r.setFabricationShaderState({
                showCage: false,
                mode: 'settled',
                cutY: 1.0,
                crossLaserAlpha: tier !== 'r1' ? Math.max(0, 1 - fp) : 0
              });
              if (fp < 1) global.requestAnimationFrame(tickFade);
            }
            if (global.requestAnimationFrame) global.requestAnimationFrame(tickFade);
            else r.setFabricationShaderState({ showCage: false, mode: 'settled', cutY: 1.0, crossLaserAlpha: 0 });
            st.t1Timers.push(setTimeout(function () {
              if (gen !== st.fabGen) return;
              r.setNodePose('CENTER_PEDESTAL', { pos: [0, 0, 0], rotDeg: [0, finalYaw, 0], scale: pedScale }, { zeta: 0.92, omega_rad_s: 18.0 });
            }, 160));
            st.settleTimer = setTimeout(function () {
              st.settleTimer = 0;
              if (gen !== st.fabGen) return;
              r.setGlowBase(0);
              r.setFabricationShaderState({ showCage: false, mode: 'settled', cutY: 1.0, crossLaserAlpha: 0 });
              recordBeatAndPhase(space.layer, 'settled', 'settled');
              updateStatusDom(space);
            }, 380);
          }
        }
        st.fabRaf = global.requestAnimationFrame(tick);
      }

      st.fabTimer = setTimeout(function () {
        st.fabTimer = 0;
        if (gen !== st.fabGen) return;
        minElapsed = true;
        tryBeginBeat2();
      }, minCageMs);

      var delayPromise = st.networkDelayMs > 0
        ? new Promise(function (resolve) { setTimeout(resolve, st.networkDelayMs); })
        : Promise.resolve();

      st.mountedHeroKey = hKey;
      return delayPromise.then(function () {
        if (gen !== st.fabGen) return { ok: false, aborted: true };
        return r.mountHeroMesh({ heroKey: hKey, heroId: heroKey, instant: true });
      }).then(function (res) {
        if (gen !== st.fabGen) return { ok: false, aborted: true };
        if (res && res.ok) {
          applyHeroTransformForProduct(r, true);
          heroReady = true;
          tryBeginBeat2();
        }
        return res;
      }).catch(function () {
        return { ok: false };
      });
    }

    function syncRenderer(space, opts) {
      opts = opts || {};
      var r = space && space.renderer;
      if (!r) return;
      var sc = STAGE_CFG[st.stage] || STAGE_CFG.stage1;
      if (space.layer) SRC.setPaletteContext(sc.ctx);
      else if (typeof r.setPaletteContext === 'function') r.setPaletteContext(sc.ctx);

      if (space.layer) {
        space.layer.setAttribute('data-sv-mto-formation', st.formation);
        space.layer.setAttribute('data-sv-mto-stage', st.stage);
      }

      var satCards = satCardsForCurrentState();
      if (typeof r.mountCardSlots === 'function') {
        r.mountCardSlots(satCards, { animateDrop: !!opts.animateDrop, forceDrop: !!opts.forceDrop });
      }
      applyFormationPoses(r, space.profile || (space.assets && space.assets.profile), !!opts.instant, !(space && space.layer));

      if (st.formation === 'FORMATION_OVERVIEW' || st.stage === 'stage3') {
        clearGuestBundleCeremony(space);
      }

      if (st.formation === 'FORMATION_OVERVIEW') {
        cancelFabrication(space);
        st.mountedHeroKey = '';
        st.fabPhase = 'overview';
        if (typeof r.mountHeroMesh === 'function') r.mountHeroMesh({ clearHero: true });
        pulseStageInvite(r, true);
        if (typeof r.setEngraveOverlay === 'function') r.setEngraveOverlay({ text: '', finish: st.finish, sweep: false });
        return;
      }

      pulseStageInvite(r, false);
      var wantKey = heroKeyForLod(space);
      if (st.mountedHeroKey !== wantKey || opts.forceFab) {
        startHeroFabrication(space, st.heroKey, { instant: !!opts.reenter });
      }
      if (typeof r.setEngraveOverlay === 'function') {
        r.setEngraveOverlay({
          text: st.stage === 'stage2' ? st.engraving : '',
          finish: st.finish,
          sweep: !!opts.engraveSweep
        });
      }
    }

    function enterWorkbench(space, heroKey, opts) {
      opts = opts || {};
      var key = heroKey && PRODUCTS[heroKey] ? heroKey : (st.lastDispatchKey || 'P505');
      var def = PRODUCTS[key];
      var wasOverview = st.formation !== 'FORMATION_WORKBENCH';
      clearGuestBundleCeremony(space);
      st.formation = 'FORMATION_WORKBENCH';
      st.heroKey = key;
      st.selectedSat = def.satIndex;
      if (def.stage === 'stage3') {
        st.stage = 'stage3';
        st.lastBespokeKey = key;
        st.tab = 'bespoke';
        st.mobileDrawerTab = opts.mobileDrawerTab || 'request';
        if (st.category !== 'kitchen_joinery') st.category = def.category;
      } else {
        st.stage = 'stage2';
        st.lastDispatchKey = key;
        if (st.tab === 'bespoke') st.tab = 'dispatch';
        st.mobileDrawerTab = opts.mobileDrawerTab || 'specs';
      }
      if (wasOverview) st.workbenchEnteredCount++;
      render(space, { full: true });
      syncRenderer(space, { forceFab: true, animateDrop: false });
    }

    function resetToOverview(space) {
      clearGuestBundleCeremony(space);
      st.formation = 'FORMATION_OVERVIEW';
      st.stage = 'stage1';
      st.workbenchResetCount++;
      st.quoteResult = null;
      if (space && space.layer) {
        space.layer.setAttribute('data-sv-fab-phase', 'overview');
        space.layer.removeAttribute('data-sv-fab-beat');
      }
      render(space, { full: true });
      syncRenderer(space, { instant: false });
    }

    function setStage(space, targetStage) {
      if (targetStage === 'stage1') { resetToOverview(space); return; }
      if (targetStage === 'stage2') { enterWorkbench(space, st.lastDispatchKey || 'P505'); return; }
      if (targetStage === 'stage3') { enterWorkbench(space, st.lastBespokeKey || 'CABINET'); }
    }

    function giftGroups() {
      var cats = [
        {
          id: 'grp-mto-gift-tumbler-mat',
          title: 'Engraved Tumbler + Diatomite Bar Mat',
          subtitle: '7-Day Dispatch · 2-pc Box Pair',
          itemIds: [PRODUCTS.P505.sku_id, PRODUCTS.P504.sku_id]
        },
        {
          id: 'grp-mto-gift-matcha-mat',
          title: 'Dehua Matcha Set + Diatomite Bar Mat',
          subtitle: '7-Day Dispatch · 2-pc Tea Studio Pair',
          itemIds: [PRODUCTS.P508.sku_id, PRODUCTS.P504.sku_id]
        }
      ];
      return cats.map(function (c) {
        var items = c.itemIds.map(function (id) {
          var key = id === PRODUCTS.P505.sku_id ? 'P505' : (id === PRODUCTS.P508.sku_id ? 'P508' : 'P504');
          var pr = PRODUCTS[key];
          return {
            sku_id: pr.sku_id, product_id: pr.sku_id, title: pr.title, price_minor: pr.price_minor,
            pool_number: 5, bundle_eligible: true, fulfillment_type: 'mto_express', ca_month1_food_lock: false, is_food: false
          };
        });
        var total = items.reduce(function (a, x) { return a + x.price_minor; }, 0);
        return { id: c.id, title: c.title, subtitle: c.subtitle, items: items, total_minor: total };
      });
    }

    function showNotice(space, msg, withUndo) {
      st.notice = msg;
      if (st.undoTimer) clearTimeout(st.undoTimer);
      var toast = space.layer && space.layer.querySelector('[data-sv-msp-toast]');
      if (!toast) return;
      toast.hidden = false;
      toast.innerHTML = '<span>' + esc(msg) + '</span>' + (withUndo ? ' <button type="button" class="sv-msp-toast-btn" data-msp-mto-undo>Undo</button>' : '');
      st.undoTimer = setTimeout(function () {
        toast.hidden = true;
        st.notice = '';
        st.lastAddedSkus = null;
      }, 3000);
    }

    function undoLastBundleAdd(space) {
      var s = store();
      if (!s || !st.lastAddedSkus || !st.lastAddedSkus.length) return;
      var box = s.getState().boxes.filter(function (b) { return b.box_id === s.getState().active_box_id; })[0];
      if (box) {
        st.lastAddedSkus.forEach(function (sku) {
          var slot = box.slots.filter(function (x) { return x.sku_id === sku; })[0];
          if (slot) s.removeSlot(slot.slot_id);
        });
      }
      st.lastAddedSkus = null;
      if (st.undoTimer) clearTimeout(st.undoTimer);
      var toast = space.layer && space.layer.querySelector('[data-sv-msp-toast]');
      if (toast) toast.hidden = true;
      render(space);
    }

    function updateStatusDom(space) {
      var layer = space && space.layer;
      if (!layer) return;
      var txt = 'Prototype ready';
      if (st.fabPhase === 'phase_a_cage') txt = 'Calibrating dimensions…';
      else if (st.fabPhase === 'phase_b_sintering') txt = 'Sintering prototype…';
      Array.prototype.forEach.call(layer.querySelectorAll('[data-sv-fab-status]'), function (el) {
        el.textContent = txt;
      });
    }

    function renderLeftRail(layer) {
      var guide = layer.querySelector('[data-sv-zone-guide]');
      if (!guide) return;
      if (st.formation === 'FORMATION_OVERVIEW' || isMobile()) {
        guide.hidden = true;
        guide.setAttribute('data-sv-open', 'false');
        guide.innerHTML = '';
        return;
      }
      /* Clean Left Corner: ONLY Back-to-1+4 reset capsule; 4 quadrant-square 3D satellites stay directly clickable */
      guide.hidden = false;
      guide.setAttribute('data-sv-open', 'true');
      guide.innerHTML = ''
        + '<div class="sv-mto-left-dock sv-mto-left-dock--minimal" data-sv-mto-left-rail>'
        + '  <button type="button" class="sv-mto-reset-btn" data-sv-mto-reset-formation aria-label="Back to 1+4 Overview Formation">← Back to 1+4</button>'
        + '</div>';
    }

    function renderCenterOverlay(layer) {
      var hs = layer.querySelector('[data-sv-msp-hs-layer]');
      if (!hs) return;
      if (st.formation === 'FORMATION_OVERVIEW') {
        /* Zero duplicate floating CTA button over center stage; 3D blue pulse + Z1 CTA lead directly into Workbench */
        hs.innerHTML = '';
      } else if (isMobile()) {
        hs.innerHTML = ''
          + '<div class="sv-mto-mob-toprail sv-mto-mob-toprail--minimal" data-sv-mto-mobile-toprail>'
          + '  <button type="button" class="sv-mto-mob-chip sv-mto-mob-chip--reset" data-sv-mto-reset-formation aria-label="Reset back to 1+4 formation">← 1+4</button>'
          + '</div>';
      } else {
        /* FIX-V03: Single process status lives cleanly inside Specs/Info panel only */
        hs.innerHTML = '';
      }
    }

    function specHtmlForCurrentHero() {
      var h = heroDef();
      var blocked = isTariffBlocked();
      var dimsDisplay = st.stage === 'stage3' ? (st.widthMm + ' × ' + st.depthMm + ' mm (50mm calibrated)') : h.dims;
      return ''
        + '<div class="sv-mto-spec-col" data-sv-mto-spec-panel>'
        + '  <div class="sv-msp-info-head">'
        + '    <div><span class="sv-mto-spec-badge">' + esc(h.badge) + '</span><h3>' + esc(h.title) + '</h3></div>'
        + '  </div>'
        + '  <p class="sv-mto-fab-status-inline" data-sv-fab-status>Prototype ready</p>'
        + '  <dl class="sv-mto-spec-dl">'
        + '    <div><dt>Dimensions</dt><dd data-sv-mto-dims-dd>' + esc(dimsDisplay) + '</dd></div>'
        + '    <div><dt>Function</dt><dd>' + esc(h.capability) + '</dd></div>'
        + '    <div><dt>Material &amp; Lab</dt><dd>' + esc(h.material) + '</dd></div>'
        + '    <div><dt>Dispatch &amp; Consolidation</dt><dd>' + esc(h.dispatch) + '</dd></div>'
        + (st.stage === 'stage3'
            ? '<div class="sv-mto-research-box" data-sv-mto-research-box>'
              + '  <dt>$0.00 · up to 3 business days (72h) Research Processing Days</dt>'
              + '  <dd>$0.00 charged at submission. Our engineers inspect structural feasibility, materials, tolerances, and regional customs duties before returning a drawing &amp; quote, adjustment options, or an honest decline if out of scope.</dd>'
              + '</div>'
            : '')
        + (blocked ? '<div class="sv-mto-tariff-block">Heavy kitchen joinery paused for US/CA due to high import duties. Switch to Wall Niche / Sintered Console or UK (GBP).</div>' : '')
        + '  </dl>'
        + '</div>';
    }

    function fillOrDispatchHtml() {
      var h = heroDef();
      if (st.stage === 'stage2') {
        if (st.tab === 'gifts') {
          var grps = giftGroups();
          return ''
            + '<div class="sv-msp-dock-panel sv-mto-bar-grid">'
            + grps.map(function (g) {
                return '<div class="sv-msp-group-card">'
                  + '  <div class="sv-msp-group-head"><strong>' + esc(g.title) + '</strong><span>' + esc(g.subtitle) + ' · ' + money(g.total_minor) + '</span></div>'
                  + '  <button type="button" class="sv-msp-hairline-btn sv-msp-group-btn" data-msp-gift-add="' + esc(g.id) + '">Add 2-pc Pair</button>'
                  + '</div>';
              }).join('')
            + '</div>';
        }
        return ''
          + '<div class="sv-msp-dock-panel sv-mto-bar-row" data-sv-mto-dispatch-bar>'
          + '  <div class="sv-mto-field-inline">'
          + '    <span class="sv-mto-field-lbl">Finish</span>'
          + '    <div class="sv-mto-seg">'
          + '      <button type="button" class="sv-mto-seg-btn" data-msp-mto-finish="gunmetal" data-active="' + (st.finish === 'gunmetal' ? 'true' : 'false') + '">Gunmetal</button>'
          + '      <button type="button" class="sv-mto-seg-btn" data-msp-mto-finish="ceramic" data-active="' + (st.finish === 'ceramic' ? 'true' : 'false') + '">Ceramic</button>'
          + '      <button type="button" class="sv-mto-seg-btn" data-msp-mto-finish="walnut" data-active="' + (st.finish === 'walnut' ? 'true' : 'false') + '">Walnut</button>'
          + '    </div>'
          + '  </div>'
          + '  <label class="sv-mto-field-inline sv-mto-field-inline--grow">'
          + '    <span class="sv-mto-field-lbl">Laser Monogram</span>'
          + '    <input type="text" maxlength="18" class="sv-mto-input" value="' + esc(st.engraving) + '" placeholder="Initials e.g. SV-26 (48h studio laser)" data-msp-mto-engrave data-sv-orbit-lock="engrave-input">'
          + '  </label>'
          + '  <button type="button" class="sv-msp-hairline-btn sv-mto-action-btn" data-msp-mto-engrave-preview>Laser Sweep</button>'
          + '  <button type="button" class="sv-msp-hairline-btn sv-mto-action-btn" data-msp-mto-add-bundle>Add ' + esc(h.shortTitle) + ' (' + money(h.price_minor) + ')</button>'
          + '</div>';
      }

      /* Stage 3: Bespoke Fill Request Bar (standalone Ocean DDP; zero Bundle Box) */
      var blocked = isTariffBlocked();
      var mk = market();
      return ''
        + '<div class="sv-msp-dock-panel sv-mto-fill-bar" data-sv-mto-fill-request>'
        + '  <div class="sv-mto-fill-controls">'
        + '    <label class="sv-mto-field-inline">'
        + '      <span class="sv-mto-field-lbl">Scope</span>'
        + '      <select class="sv-mto-select" data-msp-mto-cat data-sv-orbit-lock="cat-select">'
        + '        <option value="niche_cabinet"' + (st.category === 'niche_cabinet' ? ' selected' : '') + '>Wall Niche Cabinet</option>'
        + '        <option value="sintered_console"' + (st.category === 'sintered_console' ? ' selected' : '') + '>Sintered Stone Console</option>'
        + '        <option value="kitchen_joinery"' + (st.category === 'kitchen_joinery' ? ' selected' : '') + '>Kitchen Cabinetry &amp; Heavy Joinery</option>'
        + '      </select>'
        + '    </label>'
        + '    <label class="sv-mto-field-inline">'
        + '      <span class="sv-mto-field-lbl">W: <strong data-sv-mto-w-readout>' + st.widthMm + 'mm</strong></span>'
        + '      <input type="range" class="sv-mto-range" min="600" max="2400" step="50" value="' + st.widthMm + '" data-msp-mto-w data-sv-orbit-lock="width-slider">'
        + '    </label>'
        + '    <label class="sv-mto-field-inline">'
        + '      <span class="sv-mto-field-lbl">D: <strong data-sv-mto-d-readout>' + st.depthMm + 'mm</strong></span>'
        + '      <input type="range" class="sv-mto-range" min="250" max="600" step="50" value="' + st.depthMm + '" data-msp-mto-d data-sv-orbit-lock="depth-slider">'
        + '    </label>'
        + '    <label class="sv-mto-field-inline sv-mto-field-inline--email">'
        + '      <span class="sv-mto-field-lbl">Email</span>'
        + '      <input type="email" class="sv-mto-input" value="' + esc(st.email) + '" placeholder="you@studio.com" data-msp-mto-email data-sv-orbit-lock="email-input">'
        + '    </label>'
        + '    <label class="sv-mto-field-inline sv-mto-field-inline--notes">'
        + '      <span class="sv-mto-field-lbl">Tolerance / Notes</span>'
        + '      <input type="text" maxlength="120" class="sv-mto-input" value="' + esc(st.notes) + '" placeholder="Wall aperture clearance / notes" data-msp-mto-notes data-sv-orbit-lock="notes-input">'
        + '    </label>'
        + '  </div>'
        + '  <p class="sv-mto-fill-disclaimer">Feasibility check only (up to 3 business days / 72h Research Processing Days) — never an automated build commitment. Reply includes quote &amp; drawing, suggested adjustments, or scope feedback.</p>'
        + (st.quoteResult
            ? '<div class="sv-mto-receipt" data-sv-mto-receipt><strong>Request Logged · Under Feasibility Research (Est. response within 72h / 3 business days · $0.00 charged)</strong> — Ref #' + esc(st.quoteResult.quote_id) + ' · ' + st.widthMm + '×' + st.depthMm + ' mm (' + esc(st.quoteResult.category) + ').</div>'
            : '')
        + '</div>';
    }

    function render(space) {
      var layer = space && space.layer;
      if (!layer) return;
      var sum = summary();
      var mob = isMobile();

      layer.setAttribute('data-sv-mto-formation', st.formation);
      layer.setAttribute('data-sv-mto-stage', st.stage);

      var title = layer.querySelector('[data-sv-msp-heading]');
      if (title) title.textContent = mob ? 'MTO Craft Studio' : 'Made-to-Order Craft Studio';

      renderLeftRail(layer);
      renderCenterOverlay(layer);

      var info = layer.querySelector('[data-sv-zone-info]');
      if (info) {
        if (st.formation === 'FORMATION_OVERVIEW' || mob) {
          info.setAttribute('data-sv-open', 'false');
          info.innerHTML = '';
        } else {
          info.setAttribute('data-sv-open', 'true');
          info.innerHTML = specHtmlForCurrentHero();
          updateStatusDom(space);
        }
      }

      var rail = layer.querySelector('[data-sv-zone-rail]');
      if (rail) {
        var ticks = [
          { id: 'stage1', lbl: '1+4 Stage', active: st.stage === 'stage1' },
          { id: 'stage2', lbl: '7-Day Dispatch', active: st.stage === 'stage2' },
          { id: 'stage3', lbl: 'Bespoke MTO', active: st.stage === 'stage3' }
        ];
        rail.innerHTML = '<ol class="sv-msp-rail-track">' + ticks.map(function (tk) {
          return '<li><button type="button" class="sv-msp-tick" data-sv-mto-stage-switch="' + tk.id + '" aria-pressed="' + (tk.active ? 'true' : 'false') + '">'
            + '<span class="sv-msp-tick-dot" aria-hidden="true"></span>'
            + '<span class="sv-msp-tick-label">' + esc(tk.lbl) + '</span>'
            + '</button></li>';
        }).join('') + '</ol>';
      }

      var selbar = layer.querySelector('[data-sv-msp-selbar]');
      if (selbar) { selbar.setAttribute('data-sv-empty', 'true'); selbar.innerHTML = ''; }

      var dock = layer.querySelector('[data-sv-zone-dock]');
      if (dock) {
        if (st.formation === 'FORMATION_OVERVIEW') {
          dock.setAttribute('data-sv-dock', 'collapsed');
          dock.innerHTML = '';
        } else if (mob) {
          dock.setAttribute('data-sv-dock', 'expanded');
          dock.innerHTML = ''
            + '<div class="sv-mto-mob-drawer" data-sv-mto-mobile-drawer>'
            + '  <div class="sv-msp-dock-bar">'
            + '    <button type="button" class="sv-msp-dock-tab" data-sv-mto-drawer-tab="specs" aria-selected="' + (st.mobileDrawerTab === 'specs' ? 'true' : 'false') + '">Specs</button>'
            + '    <button type="button" class="sv-msp-dock-tab" data-sv-mto-drawer-tab="request" aria-selected="' + (st.mobileDrawerTab === 'request' ? 'true' : 'false') + '">' + (st.stage === 'stage3' ? 'Fill Request' : 'Customize / Gifts') + '</button>'
            + (st.stage === 'stage2' ? '<button type="button" class="sv-msp-dock-tab" data-msp-mto-tab="gifts" aria-selected="' + (st.tab === 'gifts' && st.mobileDrawerTab === 'request' ? 'true' : 'false') + '">Gift Pairs</button>' : '')
            + '  </div>'
            + '  <div class="sv-mto-mob-drawer-body">'
            + (st.mobileDrawerTab === 'specs' ? specHtmlForCurrentHero() : fillOrDispatchHtml())
            + '  </div>'
            + '</div>';
          updateStatusDom(space);
        } else {
          dock.setAttribute('data-sv-dock', 'expanded');
          dock.innerHTML = ''
            + '<div class="sv-msp-dock-bar">'
            + '  <button type="button" class="sv-msp-dock-tab" data-msp-mto-tab="dispatch" aria-selected="' + (st.stage === 'stage2' && st.tab === 'dispatch' ? 'true' : 'false') + '">7-Day Dispatch</button>'
            + '  <button type="button" class="sv-msp-dock-tab" data-msp-mto-tab="gifts" aria-selected="' + (st.stage === 'stage2' && st.tab === 'gifts' ? 'true' : 'false') + '">Gift Pairs (2-pc)</button>'
            + '  <button type="button" class="sv-msp-dock-tab" data-msp-mto-tab="bespoke" aria-selected="' + (st.stage === 'stage3' ? 'true' : 'false') + '">Fill Request</button>'
            + '</div>'
            + fillOrDispatchHtml();
          updateStatusDom(space);
        }
      }

      var z1 = layer.querySelector('[data-sv-zone-z1]');
      if (z1) {
        var h = heroDef();
        if (st.formation === 'FORMATION_OVERVIEW') {
          z1.innerHTML = ''
            + '<div class="sv-msp-z1-meta"><span class="sv-msp-z1-count">1+4 Craft Stage</span><span class="sv-msp-z1-sub">Tap stage or card to begin</span></div>'
            + '<button type="button" class="sv-btn sv-btn--solid sv-msp-cta" data-sv-mto-enter-workbench>Open Workbench</button>';
        } else if (st.stage === 'stage3') {
          var blk = isTariffBlocked();
          z1.innerHTML = ''
            + '<div class="sv-msp-z1-meta"><span class="sv-msp-z1-count">$0.00 Deposit · 72h Research</span><span class="sv-msp-z1-sub" data-sv-mto-z1-dims>' + st.widthMm + '×' + st.depthMm + 'mm · ' + market().toUpperCase() + '</span></div>'
            + '<button type="button" class="sv-btn sv-btn--solid sv-msp-cta" data-msp-mto-quote' + (blk ? ' disabled' : '') + '>' + (blk ? 'Tariff Paused' : 'Submit Request') + '</button>';
        } else {
          z1.innerHTML = ''
            + '<div class="sv-msp-z1-meta"><span class="sv-msp-z1-count">' + esc(h.badge) + ' · ' + money(h.price_minor) + '</span><span class="sv-msp-z1-sub">Box ' + sum.count + '/6 · Ships in 7d</span></div>'
            + '<button type="button" class="sv-btn sv-btn--solid sv-msp-cta" data-msp-mto-add-bundle>Add to Bundle</button>';
        }
      }

      var fb = layer.querySelector('[data-sv-msp-fallback]');
      if (fb) {
        var is2d = layer.getAttribute('data-sv-msp-mode') === '2d-minimal';
        fb.hidden = !is2d;
        if (is2d) {
          var cards2d = satCardsForCurrentState();
          fb.innerHTML = ''
            + '<div class="sv-msp-fb-inner">'
            + '  <div class="sv-msp-poster-bar" data-sv-msp-poster>'
            + '    <picture><source type="image/webp" srcset="' + cdnAsset('sv-model/space/posters/mto-stage-4000k-poster.webp') + '"><img src="' + cdnAsset('sv-model/space/posters/mto-stage-4000k-poster.png') + '" alt="MTO Studio 4000K view" width="360" height="125"></picture>'
            + '    <div><strong>Studio 2D Minimal Workbench</strong><p>Choose a specimen to review its specifications.</p></div>'
            + '  </div>'
            + '  <div class="sv-msp-fb-grid" data-sv-msp-workbench>'
            + cards2d.map(function (c, idx) {
                return '<div class="sv-msp-fb-card" style="background-image:url(\'' + esc(c.primaryUrl) + '\')">'
                  + '  <div class="sv-msp-fb-card-meta"><strong>' + esc(c.item.title) + '</strong><span>' + esc(c.key === 'CABINET' || c.key === 'CONSOLE' ? '72h Feasibility Research' : 'MTO · Ships in 7d') + '</span></div>'
                  + '  <button type="button" class="sv-msp-hairline-btn" data-sv-mto-select-hero="' + esc(c.key) + '">Inspect #' + (idx + 1) + '</button>'
                  + '</div>';
              }).join('')
            + '  </div>'
            + '</div>';
        }
      }
    }

    var mech = {
      id: 'mto-stage',
      sampleTiles: function () {
        return [
          cdnAsset(PRODUCTS.P505.sample),
          cdnAsset(PRODUCTS.P508.sample),
          cdnAsset(PRODUCTS.P504.sample),
          cdnAsset(PRODUCTS.CABINET.sample),
          cdnAsset(PRODUCTS.CONSOLE.sample)
        ];
      },
      onRendererReady: function (space, r, info) {
        if (info && info.ambient) {
          st.formation = 'FORMATION_OVERVIEW';
          st.stage = 'stage1';
          clearGuestBundleCeremony(space);
          r.mountCardSlots(satCardsForCurrentState(), { animateDrop: false });
          if (typeof r.mountHeroMesh === 'function') r.mountHeroMesh({ clearHero: true });
          applyFormationPoses(r, space.preset && space.assets && space.assets.profile, true, true);
          pulseStageInvite(r, true);
          return;
        }
        if (info && info.entering) {
          st.formation = 'FORMATION_OVERVIEW';
          st.stage = 'stage1';
          st.phasesObserved = [];
          st.beatsObserved = [];
          st.workbenchResetCount = 0;
          st.quoteResult = null;
          clearGuestBundleCeremony(space);
          render(space, { full: true });
        }
      },
      syncRenderer: syncRenderer,
      render: render,
      onStoreChange: function (space) { render(space); },
      onSelect: function (space, bay) {
        var keys = ['P505', 'P508', 'P504', st.lastBespokeKey || 'CABINET'];
        var target = keys[Math.max(0, Math.min(3, Number(bay || 0)))];
        enterWorkbench(space, target);
      },
      onStageSelect: function (space) {
        if (st.formation === 'FORMATION_OVERVIEW') {
          enterWorkbench(space, st.lastDispatchKey || 'P505');
        } else if (space && space.renderer) {
          space.renderer.triggerCrestSweep();
        }
      },
      onCrest: function (space) {
        if (st.formation === 'FORMATION_OVERVIEW') {
          enterWorkbench(space, st.lastDispatchKey || 'P505');
        } else {
          showNotice(space, 'Dongguan Studio CNAS & PONY Batch Verification Active.', false);
        }
      },
      onLid: function () {},
      onEmptyTap: function () {},
      onCardFlip: function (space, bay, flipped) {
        var sat = satCardsForCurrentState()[bay];
        if (sat) st.flipped[sat.sku] = !!flipped;
        render(space);
      },
      onCardMove: function () {},
      onFlickRemove: function () {},
      onKey: function (space, e) {
        if (st.formation === 'FORMATION_WORKBENCH' && st.stage === 'stage3' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
          var tag = (e.target && e.target.tagName) || '';
          if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
          e.preventDefault();
          var delta = e.key === 'ArrowRight' ? 50 : -50;
          st.widthMm = Math.max(600, Math.min(2400, st.widthMm + delta));
          st.ratchetCount++;
          applyFormationPoses(space.renderer, space.profile, false);
          render(space);
        }
      },
      onInput: function (space, e) {
        var t = e.target;
        if (!t) return;
        if (t.hasAttribute('data-msp-mto-engrave')) {
          st.engraving = String(t.value || '').slice(0, 18);
          var s = store();
          if (s && s.setMtoDraft) s.setMtoDraft({ track: 'mto_express', sku_id: heroDef().sku_id, finish: st.finish, engraving_text: st.engraving });
          if (st.engraveTimer) { clearTimeout(st.engraveTimer); st.engraveTimer = 0; }
          st.engraveTimer = setTimeout(function () {
            st.engraveTimer = 0;
            if (space.renderer) {
              space.renderer.setEngraveOverlay({ text: st.engraving, finish: st.finish, sweep: !!st.engraving });
              applyFormationPoses(space.renderer, space.profile, false);
            }
          }, 180);
        } else if (t.hasAttribute('data-msp-mto-email')) {
          st.email = String(t.value || '').slice(0, 80);
        } else if (t.hasAttribute('data-msp-mto-notes')) {
          st.notes = String(t.value || '').slice(0, 120);
        } else if (t.hasAttribute('data-msp-mto-w') || t.hasAttribute('data-msp-mto-d')) {
          var v = Math.round(Number(t.value || 1200) / 50) * 50;
          if (t.hasAttribute('data-msp-mto-w')) {
            st.widthMm = Math.max(600, Math.min(2400, v));
            var wb = Math.floor(st.widthMm / 50);
            if (wb !== st.lastWidthBucket) { st.lastWidthBucket = wb; st.ratchetCount++; }
          } else {
            st.depthMm = Math.max(250, Math.min(600, v));
            var db = Math.floor(st.depthMm / 50);
            if (db !== st.lastDepthBucket) { st.lastDepthBucket = db; st.ratchetCount++; }
          }
          if (space.renderer) applyFormationPoses(space.renderer, space.profile, true, false, true);
          /* In-place text readout updates so the slider DOM node keeps pointer/unlock lifecycle */
          if (space.layer) {
            var wr = space.layer.querySelector('[data-sv-mto-w-readout]');
            var dr = space.layer.querySelector('[data-sv-mto-d-readout]');
            var ddd = space.layer.querySelector('[data-sv-mto-dims-dd]');
            var z1d = space.layer.querySelector('[data-sv-mto-z1-dims]');
            if (wr) wr.textContent = st.widthMm + 'mm';
            if (dr) dr.textContent = st.depthMm + 'mm';
            if (ddd) ddd.textContent = st.widthMm + ' × ' + st.depthMm + ' mm (50mm calibrated)';
            if (z1d) z1d.textContent = st.widthMm + '×' + st.depthMm + 'mm · ' + market().toUpperCase();
          }
        }
      },
      onChange: function (space, e) {
        var t = e.target;
        if (!t) return;
        if (t.hasAttribute('data-msp-mto-cat')) {
          st.category = String(t.value || 'niche_cabinet');
          if (st.category === 'sintered_console') {
            enterWorkbench(space, 'CONSOLE', { mobileDrawerTab: 'request' });
          } else if (st.category === 'niche_cabinet') {
            enterWorkbench(space, 'CABINET', { mobileDrawerTab: 'request' });
          } else {
            render(space);
          }
        }
      },
      onClick: function (space, e) {
        var t = e.target && e.target.closest ? e.target.closest('[data-sv-mto-reset-formation], [data-sv-mto-enter-workbench], [data-sv-mto-stage-switch], [data-sv-mto-select-hero], [data-sv-mto-drawer-tab], [data-msp-mto-tab], [data-msp-mto-finish], [data-msp-mto-engrave-preview], [data-msp-mto-add-bundle], [data-msp-gift-add], [data-msp-mto-undo], [data-msp-mto-quote]') : null;
        if (!t) return;
        e.preventDefault();
        if (t.hasAttribute('data-sv-mto-reset-formation')) {
          resetToOverview(space);
        } else if (t.hasAttribute('data-sv-mto-enter-workbench')) {
          enterWorkbench(space, st.lastDispatchKey || 'P505');
        } else if (t.hasAttribute('data-sv-mto-stage-switch')) {
          setStage(space, t.getAttribute('data-sv-mto-stage-switch'));
        } else if (t.hasAttribute('data-sv-mto-select-hero')) {
          enterWorkbench(space, t.getAttribute('data-sv-mto-select-hero'));
        } else if (t.hasAttribute('data-sv-mto-drawer-tab')) {
          st.mobileDrawerTab = t.getAttribute('data-sv-mto-drawer-tab') || 'specs';
          render(space);
        } else if (t.hasAttribute('data-msp-mto-tab')) {
          var tb = t.getAttribute('data-msp-mto-tab');
          if (tb === 'bespoke') {
            enterWorkbench(space, st.lastBespokeKey || 'CABINET', { mobileDrawerTab: 'request' });
          } else {
            st.tab = tb;
            if (st.formation !== 'FORMATION_WORKBENCH' || st.stage !== 'stage2') {
              enterWorkbench(space, st.lastDispatchKey || 'P505', { mobileDrawerTab: 'request' });
            } else {
              if (isMobile()) st.mobileDrawerTab = 'request';
              render(space);
            }
          }
        } else if (t.hasAttribute('data-msp-mto-finish')) {
          st.finish = t.getAttribute('data-msp-mto-finish') || 'gunmetal';
          if (space.renderer) space.renderer.setEngraveOverlay({ text: st.engraving, finish: st.finish, sweep: true });
          render(space);
        } else if (t.hasAttribute('data-msp-mto-engrave-preview')) {
          if (!st.engraving) st.engraving = 'SPACE VANTA';
          var s = store();
          if (s && s.setMtoDraft) s.setMtoDraft({ track: 'mto_express', sku_id: heroDef().sku_id, finish: st.finish, engraving_text: st.engraving });
          if (space.renderer) {
            space.renderer.setEngraveOverlay({ text: st.engraving, finish: st.finish, sweep: true });
            applyFormationPoses(space.renderer, space.profile, false);
          }
          render(space);
        } else if (t.hasAttribute('data-msp-mto-add-bundle')) {
          if (st.stage !== 'stage2') return;
          var h = heroDef();
          var res = global.SVIntentRouter.dispatch('MOVE_MTO_TO_BUNDLE', {
            sku_id: h.sku_id,
            title: h.title,
            finish: st.finish, engraving_text: st.engraving
          });
          if (res && res.ok) {
            st.lastAddedSkus = [h.sku_id];
            showNotice(space, 'Added ' + h.shortTitle + (st.engraving ? ' ("' + st.engraving + '")' : '') + ' · Ships in 7d.', true);
            render(space);
            triggerBundleDropInCeremony(space);
          }
        } else if (t.hasAttribute('data-msp-gift-add')) {
          if (st.stage !== 'stage2') return;
          var gid = t.getAttribute('data-msp-gift-add');
          var gr = global.SVIntentRouter.dispatch('APPLY_MODEL_GROUP', { groupId: gid, mode: 'add', finish: st.finish, engraving_text: st.engraving });
          if (gr && gr.ok) {
            st.lastAddedSkus = gr.appliedSkus || [];
            showNotice(space, 'Added 2-pc Gift Pair (' + (gr.appliedSkus || []).length + ' pcs) to Bundle.', true);
            render(space);
            triggerBundleDropInCeremony(space);
          }
        } else if (t.hasAttribute('data-msp-mto-undo')) {
          undoLastBundleAdd(space);
        } else if (t.hasAttribute('data-msp-mto-quote')) {
          if (isTariffBlocked()) return;
          st.quoteResult = {
            quote_id: 'MTO-72H-' + st.widthMm + 'X' + st.depthMm,
            category: st.category,
            deposit_minor: 0,
            research_business_days_max: 3,
            sla_hours: 72,
            market: market()
          };
          showNotice(space, 'Request Logged · Under Feasibility Research (Est. 72h / 3 business days · $0.00 charged)', false);
          render(space);
        }
      },
      applyModelGroup: function (space, data) {
        data = data || {};
        var grps = giftGroups();
        var grp = null;
        for (var i = 0; i < grps.length; i++) if (grps[i].id === data.groupId) { grp = grps[i]; break; }
        if (!grp) return { ok: false, intent: 'APPLY_MODEL_GROUP', llmCallsCount: 0, reason: 'GROUP_NOT_FOUND' };
        var s = store();
        var applied = [];
        var engr = String(data.engraving_text !== undefined ? data.engraving_text : st.engraving || '').slice(0, 18);
        if (s && s.setMtoDraft && engr) s.setMtoDraft({ track: 'mto_express', sku_id: grp.items[0].sku_id, engraving_text: engr });
        if (s && typeof s.addSlot === 'function') {
          var box = s.getState().boxes.filter(function (b) { return b.box_id === s.getState().active_box_id; })[0] || { slots: [] };
          var existing = {}; box.slots.forEach(function (x) { existing[x.sku_id] = true; });
          grp.items.forEach(function (it) {
            if (existing[it.sku_id]) return;
            var res = s.addSlot(Object.assign({ bundle_eligible: true, fulfillment_type: 'mto_express', pool_number: 5, finish: st.finish, engraving_text: engr }, it));
            if (res && res.ok) applied.push(it.sku_id);
          });
        }
        return { ok: true, intent: 'APPLY_MODEL_GROUP', llmCallsCount: 0, mode: data.mode || 'add', groupId: grp.id, appliedSkus: applied, engraving_text: engr };
      },
      getState: function () {
        return JSON.parse(JSON.stringify({
          formation: st.formation,
          satelliteFormation: 'quadrant-square',
          stage: st.stage,
          paletteCtx: (STAGE_CFG[st.stage] || STAGE_CFG.stage1).ctx,
          heroKey: st.heroKey,
          selectedSat: st.selectedSat,
          tab: st.tab,
          mobileDrawerTab: st.mobileDrawerTab,
          engraving: st.engraving,
          finish: st.finish,
          widthMm: st.widthMm,
          depthMm: st.depthMm,
          category: st.category,
          ratchetCount: st.ratchetCount,
          tariffBlocked: isTariffBlocked(),
          quoteResult: st.quoteResult,
          flipped: st.flipped,
          fabPhase: st.fabPhase,
          fabCutY: st.fabCutY,
          phasesObserved: st.phasesObserved,
          beatsObserved: st.beatsObserved,
          invitePulseTriggered: st.invitePulseTriggered,
          bundleDropInCount: st.bundleDropInCount,
          bundleDropInActive: st.bundleDropInActive,
          workbenchEnteredCount: st.workbenchEnteredCount,
          workbenchResetCount: st.workbenchResetCount
        }));
      },
      _st: st
    };

    SRC.registerMechanism('mto-stage', mech);
    global.SVModelSpaceMtoMechanism = mech;
    SRC._mtoDebug = {
      getState: mech.getState,
      setNetworkDelayMs: function (ms) { st.networkDelayMs = Math.max(0, Number(ms || 0)); },
      forcePhaseForCapture: function (cutYOrNull) {
        st.holdMidSinterCut = (cutYOrNull === null || cutYOrNull === undefined) ? null : Number(cutYOrNull);
      },
      setHoldBundleDropIn: function (on) {
        st.holdBundleDropIn = !!on;
      },
      releaseBundleDropIn: function () {
        st.holdBundleDropIn = false;
        var sp = SRC.getSpace();
        if (sp && sp.renderer) {
          clearGuestBundleCeremony(sp);
          applyFormationPoses(sp.renderer, sp.profile, false);
        }
      }
    };
  });
})(window);
