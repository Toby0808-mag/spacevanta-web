/* SpaceVanta SFX-2 Vision Sub-Module — Wordless 4-Beat Origami Cycle & <dialog> Spatial Atrium
 * Path: web/public/sv-driver/fx/component/vision-origami-scene.js (A / VC-03R · L5@v01)
 * Lazy-loaded ONLY when [data-sv-fx="vision-space"] exists. Zero future buzzwords; pure SV geometric origami:
 *  VN-01 Origin SV -> VN-02 Paper Plane into House -> VN-03 House & Canopy Dome -> VN-04 Return Resonance to SV.
 * Embedded state (Z3·I2): 1 full cycle on viewport entry then rests on lit-house frame; off-screen IO pause.
 * <dialog> Spatial Ascension (Z3·I3 P-A r3 golden-ratio bi-harmonic skyline): Esc/backdrop/close < 100ms + focus restore.
 */
(function (global) {
  'use strict';

  var PHI = 1.61803398875;
  var PHI_INV = 0.61803398875;
  var NODES = [
    { id: 'vn-01-origin',    code: '01', pos: 0.08 },
    { id: 'vn-02-threshold', code: '02', pos: 0.36 },
    { id: 'vn-03-canopy',    code: '03', pos: 0.68 },
    { id: 'vn-04-return',    code: '04', pos: 1.00 }
  ];

  function createSvg(tag, attrs) {
    var el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    if (attrs) {
      for (var k in attrs) {
        if (Object.prototype.hasOwnProperty.call(attrs, k)) el.setAttribute(k, String(attrs[k]));
      }
    }
    return el;
  }

  function buildOrigamiSvg() {
    var svg = createSvg('svg', { class: 'sv-vision-svg', viewBox: '0 0 360 150', 'aria-hidden': 'true' });

    /* Horizon baseline */
    svg.appendChild(createSvg('line', { x1: '18', y1: '124', x2: '342', y2: '124', stroke: 'var(--sv-line, var(--svd-line))', 'stroke-width': '1' }));

    /* Return resonance path (VN-04) */
    var returnArc = createSvg('path', {
      d: 'M278,124 C220,146 112,144 48,108',
      fill: 'none',
      stroke: 'var(--sv-seam, var(--svd-seam))',
      'stroke-width': '1.3',
      'stroke-dasharray': '260',
      'stroke-dashoffset': '0',
      'data-sv-p2-node': 'vn-04-return'
    });
    svg.appendChild(returnArc);

    /* Flight arc from SV Origin to House Eave (VN-01 -> VN-02) */
    var flightArc = createSvg('path', {
      d: 'M52,92 C112,32 186,28 242,76',
      fill: 'none',
      stroke: 'var(--sv-seam-aura, var(--svd-seam-aura))',
      'stroke-width': '3',
      'stroke-linecap': 'round'
    });
    var flightCore = createSvg('path', {
      d: 'M52,92 C112,32 186,28 242,76',
      fill: 'none',
      stroke: 'var(--sv-seam, var(--svd-seam))',
      'stroke-width': '1.35',
      'stroke-linecap': 'round',
      'stroke-dasharray': '240',
      'stroke-dashoffset': '0'
    });
    svg.appendChild(flightArc);
    svg.appendChild(flightCore);

    /* VN-01: Origin SV chamfer prism */
    var originG = createSvg('g', { 'data-sv-p2-origin': 'sv-prism', 'data-sv-p2-node': 'vn-01-origin' });
    originG.appendChild(createSvg('polygon', { points: '34,82 54,74 62,102 42,110', fill: 'var(--sv-gunmetal, var(--svd-gunmetal))', stroke: 'var(--sv-seam-aura, var(--svd-seam-aura))', 'stroke-width': '1.2' }));
    originG.appendChild(createSvg('polygon', { points: '54,74 66,80 62,102', fill: 'var(--sv-silver, var(--svd-silver))' }));
    originG.appendChild(createSvg('line', { x1: '44', y1: '78', x2: '52', y2: '106', stroke: 'var(--sv-seam, var(--svd-seam))', 'stroke-width': '1.5' }));
    svg.appendChild(originG);

    /* VN-03: Canopy dome covering living geometry nodes */
    var canopyG = createSvg('g', { 'data-sv-p2-obj': 'canopy-dome', 'data-sv-p2-node': 'vn-03-canopy' });
    canopyG.appendChild(createSvg('path', { d: 'M198,124 A82,66 0 0,1 334,124', fill: 'none', stroke: 'var(--sv-seam-aura, var(--svd-seam-aura))', 'stroke-width': '3.5' }));
    canopyG.appendChild(createSvg('path', { d: 'M198,124 A82,66 0 0,1 334,124', fill: 'none', stroke: 'var(--sv-seam, var(--svd-seam))', 'stroke-width': '1.25' }));
    canopyG.appendChild(createSvg('circle', { cx: '216', cy: '116', r: '3', fill: 'var(--sv-seam, var(--svd-seam))' }));
    canopyG.appendChild(createSvg('circle', { cx: '316', cy: '116', r: '3', fill: 'var(--sv-seam, var(--svd-seam))' }));
    svg.appendChild(canopyG);

    /* VN-02: Architectural pitched-roof house shell */
    var houseG = createSvg('g', { 'data-sv-p2-obj': 'house-shell', 'data-sv-p2-node': 'vn-02-threshold' });
    houseG.appendChild(createSvg('polygon', { points: '234,82 266,54 298,82 298,124 234,124', fill: 'var(--sv-paper, var(--svd-paper))', stroke: 'var(--sv-gunmetal, var(--svd-gunmetal))', 'stroke-width': '1.5' }));
    houseG.appendChild(createSvg('polyline', { points: '228,85 266,51 304,85', fill: 'none', stroke: 'var(--sv-gunmetal, var(--svd-gunmetal))', 'stroke-width': '2' }));
    var houseGlow = createSvg('rect', { x: '258', y: '96', width: '16', height: '28', fill: 'var(--sv-seam-aura, var(--svd-seam-aura))', stroke: 'var(--sv-seam, var(--svd-seam))', 'stroke-width': '1' });
    houseG.appendChild(houseGlow);
    svg.appendChild(houseG);

    /* Origami paper plane (upper paper wing, lower subtle wing, gunmetal spine + seam core) */
    var planeG = createSvg('g', { 'data-sv-p2-obj': 'origami-plane' });
    planeG.appendChild(createSvg('polygon', { points: '-14,-5 16,0 -10,2', fill: 'var(--sv-paper, var(--svd-paper))', stroke: 'var(--sv-gunmetal, var(--svd-gunmetal))', 'stroke-width': '1' }));
    planeG.appendChild(createSvg('polygon', { points: '-10,2 16,0 -8,7', fill: 'var(--sv-paper-subtle, var(--svd-paper-2))', stroke: 'var(--sv-gunmetal, var(--svd-gunmetal))', 'stroke-width': '1' }));
    planeG.appendChild(createSvg('line', { x1: '-10', y1: '1.5', x2: '15', y2: '0', stroke: 'var(--sv-seam, var(--svd-seam))', 'stroke-width': '1.3' }));
    svg.appendChild(planeG);

    return {
      svg: svg,
      planeG: planeG,
      flightCore: flightCore,
      returnArc: returnArc,
      canopyG: canopyG,
      houseGlow: houseGlow,
      originG: originG
    };
  }

  function applyProgressToRig(rig, p) {
    var clamped = Math.max(0, Math.min(1, p));
    /* Parabolic origami plane trajectory across Beat I & II (0..0.55) */
    var ft = Math.min(1, clamped / 0.52);
    var px = 52 + (246 - 52) * ft;
    var py = 92 - Math.sin(ft * Math.PI) * 52 + (76 - 92) * ft;
    var bank = (-18 * (1 - ft) + 12 * ft).toFixed(1);
    var wingScale = (0.94 + 0.08 * Math.sin(ft * Math.PI * 3)).toFixed(3);
    rig.planeG.setAttribute('transform', 'translate(' + px.toFixed(1) + ',' + py.toFixed(1) + ') rotate(' + bank + ') scale(1,' + wingScale + ')');
    rig.planeG.style.opacity = clamped < 0.62 ? '1' : String(Math.max(0.18, 1 - (clamped - 0.62) * 2.2));

    rig.flightCore.setAttribute('stroke-dashoffset', String(Math.max(0, Math.round(240 * (1 - ft)))));
    var houseLit = clamped >= 0.42 ? Math.min(1, (clamped - 0.42) / 0.20) : 0.15;
    rig.houseGlow.style.opacity = houseLit.toFixed(2);

    var canopyOp = clamped >= 0.56 ? Math.min(1, (clamped - 0.56) / 0.22) : 0.12;
    rig.canopyG.style.opacity = canopyOp.toFixed(2);

    var retT = clamped >= 0.74 ? Math.min(1, (clamped - 0.74) / 0.26) : 0;
    rig.returnArc.setAttribute('stroke-dashoffset', String(Math.round(260 * (1 - retT))));
    rig.returnArc.style.opacity = retT > 0 ? '0.9' : '0.15';
  }

  function activeNodeForProgress(p) {
    if (p < 0.24) return NODES[0].id;
    if (p < 0.54) return NODES[1].id;
    if (p < 0.82) return NODES[2].id;
    return NODES[3].id;
  }

  function createVisionController(ctx) {
    var destroyed = false;
    var instances = [];
    var dialogEl = null;
    var dialogRig = null;
    var dialogSkyline = null;
    var dialogScrub = null;
    var dialogNodeBtns = [];
    var dialogRaf = 0;
    var dialogProgress = 0.08;
    var dialogPaused = false;
    var dialogTriggerEl = null;
    var io = null;

    function syncDots(dots, nodeId) {
      for (var i = 0; i < dots.length; i++) {
        dots[i].setAttribute('aria-pressed', dots[i].getAttribute('data-sv-node-id') === nodeId ? 'true' : 'false');
      }
      ctx.onNodeChange(nodeId);
    }

    function playSingleCycle(inst) {
      if (destroyed) return;
      var tier = ctx.getCompTier();
      if (tier === 'static' || tier === 'r1') {
        applyProgressToRig(inst.rig, 1);
        syncDots(inst.dots, 'vn-04-return');
        return;
      }
      if (inst.raf) global.cancelAnimationFrame(inst.raf);
      var t0 = (global.performance && performance.now()) || Date.now();
      var dur = 3600;
      function step(ts) {
        if (destroyed || !inst.inView) { inst.raf = 0; return; }
        var p = Math.min(1, ((ts || Date.now()) - t0) / dur);
        applyProgressToRig(inst.rig, p);
        syncDots(inst.dots, activeNodeForProgress(p));
        if (p < 1) {
          inst.raf = global.requestAnimationFrame(step);
        } else {
          inst.raf = 0;
          inst.playedOnce = true;
        }
      }
      inst.raf = global.requestAnimationFrame(step);
    }

    function ensureDialog() {
      if (dialogEl && document.contains(dialogEl)) return dialogEl;
      var dlg = document.createElement('dialog');
      dlg.className = 'sv-vision-dialog';
      dlg.setAttribute('aria-label', 'Space Vanta Origami Vision Space');
      dlg.setAttribute('data-sv-zone', 'z3');

      var inner = document.createElement('div');
      inner.className = 'sv-vision-dialog__inner';

      var head = document.createElement('div');
      head.className = 'sv-vision-dialog__head';
      var brand = document.createElement('span');
      brand.className = 'sv-vision-dialog__brand notranslate';
      brand.setAttribute('translate', 'no');
      brand.textContent = 'Space Vanta';
      var closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'sv-vision-dialog__close';
      closeBtn.setAttribute('aria-label', 'Close Vision Space');
      closeBtn.textContent = '×';
      closeBtn.addEventListener('click', closeDialog);
      head.appendChild(brand);
      head.appendChild(closeBtn);

      var stage = document.createElement('div');
      stage.className = 'sv-vision-dialog__stage';
      stage.setAttribute('aria-hidden', 'true');
      dialogSkyline = document.createElement('div');
      dialogSkyline.className = 'sv-vision-skyline';
      stage.appendChild(dialogSkyline);
      dialogRig = buildOrigamiSvg();
      dialogRig.svg.style.height = '260px';
      stage.appendChild(dialogRig.svg);

      var nodesRow = document.createElement('div');
      nodesRow.className = 'sv-vision-dialog__nodes';
      dialogNodeBtns = [];
      for (var i = 0; i < NODES.length; i++) {
        (function (nd) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'sv-vision-node-btn';
          b.setAttribute('data-sv-node-id', nd.id);
          b.setAttribute('aria-pressed', 'false');
          b.textContent = nd.code;
          b.addEventListener('click', function () {
            dialogPaused = true;
            dialogProgress = nd.pos;
            applyProgressToRig(dialogRig, dialogProgress);
            if (dialogScrub) dialogScrub.value = String(Math.round(dialogProgress * 100));
            syncDots(dialogNodeBtns, nd.id);
          });
          nodesRow.appendChild(b);
          dialogNodeBtns.push(b);
        })(NODES[i]);
      }

      dialogScrub = document.createElement('input');
      dialogScrub.type = 'range';
      dialogScrub.min = '0';
      dialogScrub.max = '100';
      dialogScrub.value = '8';
      dialogScrub.className = 'sv-vision-scrub';
      dialogScrub.setAttribute('aria-label', 'Vision cycle timeline');
      dialogScrub.addEventListener('input', function () {
        dialogPaused = true;
        dialogProgress = Number(dialogScrub.value) / 100;
        applyProgressToRig(dialogRig, dialogProgress);
        syncDots(dialogNodeBtns, activeNodeForProgress(dialogProgress));
      });

      inner.appendChild(head);
      inner.appendChild(stage);
      inner.appendChild(nodesRow);
      inner.appendChild(dialogScrub);
      dlg.appendChild(inner);

      /* Backdrop click closes instantly (< 100ms) */
      dlg.addEventListener('click', function (e) {
        if (e.target === dlg) closeDialog();
      });
      dlg.addEventListener('cancel', function (e) {
        e.preventDefault();
        closeDialog();
      });

      document.body.appendChild(dlg);
      dialogEl = dlg;
      return dlg;
    }

    function dialogTick(ts) {
      dialogRaf = 0;
      if (destroyed || !dialogEl || !dialogEl.open) return;
      var tier = ctx.getDialogTier();
      if (tier === 'static' || tier === 'r1') {
        applyProgressToRig(dialogRig, 1);
        syncDots(dialogNodeBtns, 'vn-04-return');
        return;
      }
      if (!dialogPaused) {
        dialogProgress = (dialogProgress + 0.0028) % 1;
        applyProgressToRig(dialogRig, dialogProgress);
        if (dialogScrub) dialogScrub.value = String(Math.round(dialogProgress * 100));
        syncDots(dialogNodeBtns, activeNodeForProgress(dialogProgress));
      }
      if (tier === 'r3' && dialogSkyline) {
        var ph = (ts || Date.now()) * 0.0006;
        var w = 0.62 * Math.sin(ph) + 0.38 * Math.sin(PHI * ph + PHI_INV);
        dialogSkyline.style.transform = 'translate3d(' + (w * 12).toFixed(2) + '%, 0, 0)';
        dialogSkyline.style.opacity = (0.16 + 0.10 * (0.5 + 0.5 * w)).toFixed(3);
      }
      dialogRaf = global.requestAnimationFrame(dialogTick);
    }

    function openDialog(triggerEl) {
      if (destroyed) return false;
      dialogTriggerEl = triggerEl || document.activeElement;
      var dlg = ensureDialog();
      var tier = ctx.getDialogTier();
      dlg.setAttribute('data-sv-dialog-tier', tier);
      dialogPaused = false;
      dialogProgress = 0.08;
      if (typeof dlg.showModal === 'function') {
        if (!dlg.open) dlg.showModal();
      } else {
        dlg.setAttribute('open', '');
      }
      applyProgressToRig(dialogRig, tier === 'static' || tier === 'r1' ? 1 : dialogProgress);
      syncDots(dialogNodeBtns, activeNodeForProgress(tier === 'static' || tier === 'r1' ? 1 : dialogProgress));
      if (dialogRaf) global.cancelAnimationFrame(dialogRaf);
      if (tier !== 'static' && tier !== 'r1') {
        dialogRaf = global.requestAnimationFrame(dialogTick);
      }
      return true;
    }

    function closeDialog() {
      if (!dialogEl) return false;
      if (dialogRaf) { global.cancelAnimationFrame(dialogRaf); dialogRaf = 0; }
      if (typeof dialogEl.close === 'function' && dialogEl.open) {
        dialogEl.close();
      } else {
        dialogEl.removeAttribute('open');
      }
      if (dialogTriggerEl && typeof dialogTriggerEl.focus === 'function' && document.contains(dialogTriggerEl)) {
        try { dialogTriggerEl.focus(); } catch (_) {}
      }
      return true;
    }

    function mountHost(host) {
      if (!host || host.getAttribute('data-sv-vision-mounted') === 'true') return;
      host.setAttribute('data-sv-vision-mounted', 'true');

      var mountTarget = host.querySelector('[data-sv-vision-stage-slot]') || host;
      var stage = document.createElement('div');
      stage.className = 'sv-vision-stage';

      var rig = buildOrigamiSvg();
      stage.appendChild(rig.svg);

      var controls = document.createElement('div');
      controls.className = 'sv-vision-controls';

      var dotsWrap = document.createElement('div');
      dotsWrap.className = 'sv-vision-dots';
      var dots = [];
      for (var i = 0; i < NODES.length; i++) {
        (function (nd) {
          var d = document.createElement('button');
          d.type = 'button';
          d.className = 'sv-vision-dot';
          d.setAttribute('data-sv-node-id', nd.id);
          d.setAttribute('aria-label', 'Focus node ' + nd.code);
          d.setAttribute('aria-pressed', nd.id === 'vn-04-return' ? 'true' : 'false');
          d.addEventListener('click', function () {
            applyProgressToRig(rig, nd.pos);
            syncDots(dots, nd.id);
          });
          dotsWrap.appendChild(d);
          dots.push(d);
        })(NODES[i]);
      }

      var actions = document.createElement('div');
      actions.className = 'sv-vision-actions';

      var inst = { host: host, stage: stage, rig: rig, dots: dots, raf: 0, inView: true, playedOnce: false };

      var replayBtn = document.createElement('button');
      replayBtn.type = 'button';
      replayBtn.className = 'sv-vision-btn';
      replayBtn.textContent = 'Replay';
      replayBtn.addEventListener('click', function () { playSingleCycle(inst); });

      var expandBtn = document.createElement('button');
      expandBtn.type = 'button';
      expandBtn.className = 'sv-vision-btn';
      expandBtn.setAttribute('data-sv-vision-open', 'true');
      expandBtn.textContent = 'Enter Fullscreen Space';
      expandBtn.addEventListener('click', function () { openDialog(expandBtn); });

      actions.appendChild(replayBtn);
      actions.appendChild(expandBtn);
      controls.appendChild(dotsWrap);
      controls.appendChild(actions);
      stage.appendChild(controls);
      mountTarget.appendChild(stage);

      applyProgressToRig(rig, 1);
      instances.push(inst);
    }

    for (var h = 0; h < ctx.hosts.length; h++) {
      mountHost(ctx.hosts[h]);
    }

    if (typeof global.IntersectionObserver === 'function') {
      io = new global.IntersectionObserver(function (entries) {
        for (var i = 0; i < entries.length; i++) {
          for (var j = 0; j < instances.length; j++) {
            if (instances[j].host === entries[i].target) {
              instances[j].inView = entries[i].isIntersecting;
              if (entries[i].isIntersecting && !instances[j].playedOnce) {
                playSingleCycle(instances[j]);
              } else if (!entries[i].isIntersecting && instances[j].raf) {
                global.cancelAnimationFrame(instances[j].raf);
                instances[j].raf = 0;
              }
            }
          }
        }
      }, { threshold: 0.15 });
      for (var k = 0; k < instances.length; k++) io.observe(instances[k].host);
    } else {
      for (var m = 0; m < instances.length; m++) playSingleCycle(instances[m]);
    }

    function onWebGLLoss() {
      ctx.degradeDialogToR2();
      if (dialogEl) dialogEl.setAttribute('data-sv-dialog-tier', 'r2');
    }
    global.addEventListener('webglcontextlost', onWebGLLoss, { passive: true });

    return {
      openDialog: openDialog,
      closeDialog: closeDialog,
      isDialogOpen: function () { return Boolean(dialogEl && dialogEl.open); },
      destroy: function () {
        destroyed = true;
        closeDialog();
        global.removeEventListener('webglcontextlost', onWebGLLoss);
        if (io) { io.disconnect(); io = null; }
        for (var i = 0; i < instances.length; i++) {
          if (instances[i].raf) global.cancelAnimationFrame(instances[i].raf);
          if (instances[i].stage && instances[i].stage.parentNode) {
            instances[i].stage.parentNode.removeChild(instances[i].stage);
          }
          if (instances[i].host) {
            instances[i].host.removeAttribute('data-sv-vision-mounted');
          }
        }
        if (dialogEl && dialogEl.parentNode) dialogEl.parentNode.removeChild(dialogEl);
        dialogEl = null;
      }
    };
  }

  if (global.SV && global.SV.compFx && typeof global.SV.compFx._registerVision === 'function') {
    global.SV.compFx._registerVision(createVisionController);
  }
})(window);
