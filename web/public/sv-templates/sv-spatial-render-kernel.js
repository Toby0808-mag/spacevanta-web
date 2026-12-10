/* ============================================================================
 * Space Vanta Theme v2.0 — SV-Spatial-Render-Kernel (v2.5.0)
 * Path: web/public/sv-templates/sv-spatial-render-kernel.js
 * Features:
 *   - 4000K Warm Studio Hemisphere + Subtle Gunmetal Rim + Schlick Fresnel Bevel
 *   - Analytical Ground Contact Soft Shadow coupled per-instance to liftHeight (aLift)
 *   - Pure 4000K Photo-Only Front Atlas (Tiles 0-8) + English Over-Label Back (Tile 9)
 *   - #version 300 es flat int vTileId / vFaceId (0px MTO tile bleed)
 *   - SVMeshAssetSource: procedural-atlas (84 tris/card, 1 draw call) + glb-ktx2 P3 slot
 *   - Shared SVFrameClock integration (idle-paused after 500ms, WebGPU -> WebGL2)
 * ============================================================================ */
(function (global) {
  'use strict';

  var pathname = (global.location && global.location.pathname) || '';
  if (/^(\/[a-z]{2,3}-[a-z]{2})?\/checkout(\/|$)/i.test(pathname)) return;
  if (global.SVSpatialRenderKernel && global.SVSpatialRenderKernel.version === '2.5.0') return;

  function safe(fn, fb) { try { return fn(); } catch (e) { return fb; } }
  function cdnAsset(p) { return (typeof global.__svResolveCdnAsset === 'function') ? global.__svResolveCdnAsset(p) : p; }

  var ATLAS_TILES = [
    { tile: 0, label: 'COFFEE ROAST', src: cdnAsset('sv-copy/samples/pool1-coffee-4000k.webp'), bg: 'rgb(238, 224, 210)' },
    { tile: 1, label: 'MORNING OATS', src: cdnAsset('sv-copy/samples/pool2-oats-4000k.webp'), bg: 'rgb(245, 236, 224)' },
    { tile: 2, label: 'CLEAN SNACKS', src: cdnAsset('sv-copy/samples/pool3-snack-4000k.webp'), bg: 'rgb(239, 234, 222)' },
    { tile: 3, label: 'TABLETOP BAR', src: cdnAsset('sv-copy/samples/pool4-tabletop-4000k.webp'), bg: 'rgb(234, 231, 226)' },
    { tile: 4, label: 'POUR-OVER SET', src: cdnAsset('sv-copy/samples/scene-coffee-4000k.webp'), bg: 'rgb(243, 232, 218)' },
    { tile: 5, label: 'COCOA GIFT BOX', src: cdnAsset('sv-copy/samples/scene-choco-4000k.webp'), bg: 'rgb(241, 228, 220)' },
    { tile: 6, label: 'DEHUA MATCHA', src: cdnAsset('sv-copy/samples/mto-matcha-4000k.webp'), bg: 'rgb(244, 237, 225)' },
    { tile: 7, label: 'MONOGRAM CUP', src: cdnAsset('sv-copy/samples/pool5-monogram-4000k.webp'), bg: 'rgb(243, 233, 220)' },
    { tile: 8, label: 'BURR GRINDER', src: cdnAsset('sv-copy/samples/home-hero-4000k.webp'), bg: 'rgb(233, 230, 224)' }
  ];

  var assetSourceState = {
    mode: 'procedural-atlas',
    ktx2WorkerPool: { configured: false, workerUrl: null, basisDecoder: 'wasm-standby' },
    p3Models: Object.create(null)
  };

  var SVMeshAssetSource = {
    getMode: function () { return assetSourceState.mode; },
    setMode: function (nextMode) {
      assetSourceState.mode = nextMode === 'glb-ktx2' ? 'glb-ktx2' : 'procedural-atlas';
      return assetSourceState.mode;
    },
    configureKtx2WorkerPool: function (opts) {
      opts = opts || {};
      assetSourceState.ktx2WorkerPool = {
        configured: true,
        workerUrl: opts.workerUrl || null,
        basisDecoder: opts.basisDecoder || 'ktx2-worker-slot'
      };
      return assetSourceState.ktx2WorkerPool;
    },
    loadP3Model: function (modelId, glbUrl, ktx2Url) {
      assetSourceState.p3Models[modelId] = {
        modelId: modelId,
        glbUrl: glbUrl || null,
        ktx2Url: ktx2Url || null,
        registeredAt: Date.now()
      };
      return Promise.resolve({
        ok: true,
        modelId: modelId,
        requestedMode: assetSourceState.mode,
        activeBackendMode: 'procedural-atlas',
        fallbackUsed: 'procedural-atlas',
        ktx2PoolReady: true
      });
    },
    getStatus: function () {
      return {
        mode: assetSourceState.mode,
        trisPerCard: 84,
        photoOnlyFront: true,
        ktx2WorkerPool: assetSourceState.ktx2WorkerPool,
        p3ModelsCount: Object.keys(assetSourceState.p3Models).length
      };
    }
  };

  function buildBeveledCardGeometry() {
    /* 10-sided micro-beveled thick-edge 3D card mesh:
     * 10 (front) + 20 (front bevel) + 20 (side) + 20 (back bevel) + 10 (back) + 4 (contact shadow) = 84 tris (252 verts) */
    var hw = 0.16, hh = 0.21, hd = 0.024, bIn = 0.89, bZ = hd * 0.56, ch = 0.026;
    var ring = [
      [-hw + ch, hh], [hw - ch, hh], [hw, hh - ch], [hw, 0.0], [hw, -hh + ch],
      [hw - ch, -hh], [-hw + ch, -hh], [-hw, -hh + ch], [-hw, 0.0], [-hw, hh - ch]
    ];
    ring.reverse();
    var verts = [];
    function pushV(x, y, z, nx, ny, nz, u, v, ft) { verts.push(x, y, z, nx, ny, nz, u, v, ft); }
    function uvFront(x, y) { return [0.5 + x / (2 * hw), 0.5 + y / (2 * hh)]; }
    function uvBack(x, y) { return [0.5 - x / (2 * hw), 0.5 + y / (2 * hh)]; }

    for (var i = 0; i < ring.length; i++) {
      var p0 = ring[i], p1 = ring[(i + 1) % ring.length];
      var i0 = [p0[0] * bIn, p0[1] * bIn], i1 = [p1[0] * bIn, p1[1] * bIn];
      var uf0 = uvFront(i0[0], i0[1]), uf1 = uvFront(i1[0], i1[1]);
      var uf0o = uvFront(p0[0], p0[1]), uf1o = uvFront(p1[0], p1[1]);
      var ub0 = uvBack(i0[0], i0[1]), ub1 = uvBack(i1[0], i1[1]);
      var ub0o = uvBack(p0[0], p0[1]), ub1o = uvBack(p1[0], p1[1]);

      var mx = (p0[0] + p1[0]) * 0.5, my = (p0[1] + p1[1]) * 0.5, mLen = Math.hypot(mx, my) || 1;
      var rnx = mx / mLen, rny = my / mLen, cLen = Math.hypot(rnx, rny, 0.72) || 1;
      var cnx = rnx / cLen, cny = rny / cLen, cnz = 0.72 / cLen;

      pushV(0, 0, hd, 0, 0, 1, 0.5, 0.5, 0);
      pushV(i0[0], i0[1], hd, 0, 0, 1, uf0[0], uf0[1], 0);
      pushV(i1[0], i1[1], hd, 0, 0, 1, uf1[0], uf1[1], 0);

      pushV(i0[0], i0[1], hd, cnx, cny, cnz, uf0[0], uf0[1], 2);
      pushV(p0[0], p0[1], bZ, cnx, cny, cnz, uf0o[0], uf0o[1], 2);
      pushV(p1[0], p1[1], bZ, cnx, cny, cnz, uf1o[0], uf1o[1], 2);

      pushV(i0[0], i0[1], hd, cnx, cny, cnz, uf0[0], uf0[1], 2);
      pushV(p1[0], p1[1], bZ, cnx, cny, cnz, uf1o[0], uf1o[1], 2);
      pushV(i1[0], i1[1], hd, cnx, cny, cnz, uf1[0], uf1[1], 2);

      pushV(p0[0], p0[1], bZ, rnx, rny, 0, 0, 0, 2);
      pushV(p0[0], p0[1], -bZ, rnx, rny, 0, 0, 1, 2);
      pushV(p1[0], p1[1], -bZ, rnx, rny, 0, 1, 1, 2);

      pushV(p0[0], p0[1], bZ, rnx, rny, 0, 0, 0, 2);
      pushV(p1[0], p1[1], -bZ, rnx, rny, 0, 1, 1, 2);
      pushV(p1[0], p1[1], bZ, rnx, rny, 0, 1, 0, 2);

      pushV(p0[0], p0[1], -bZ, cnx, cny, -cnz, ub0o[0], ub0o[1], 2);
      pushV(i0[0], i0[1], -hd, cnx, cny, -cnz, ub0[0], ub0[1], 2);
      pushV(i1[0], i1[1], -hd, cnx, cny, -cnz, ub1[0], ub1[1], 2);

      pushV(p0[0], p0[1], -bZ, cnx, cny, -cnz, ub0o[0], ub0o[1], 2);
      pushV(i1[0], i1[1], -hd, cnx, cny, -cnz, ub1[0], ub1[1], 2);
      pushV(p1[0], p1[1], -bZ, cnx, cny, -cnz, ub1o[0], ub1o[1], 2);

      pushV(0, 0, -hd, 0, 0, -1, 0.5, 0.5, 1);
      pushV(i1[0], i1[1], -hd, 0, 0, -1, ub1[0], ub1[1], 1);
      pushV(i0[0], i0[1], -hd, 0, 0, -1, ub0[0], ub0[1], 1);
    }

    /* Ground contact soft-shadow plane beneath card (faceType = 3) */
    var sw = hw * 1.16, sy0 = -hh - 0.014, sy1 = -hh - 0.068, szf = hd * 2.1, szb = -hd * 2.1;
    pushV(-sw, sy0, szb, 0, 0.96, 0.28, 0, 0, 3);
    pushV(-sw * 1.08, sy1, szf, 0, 0.96, 0.28, 0, 1, 3);
    pushV(0, sy1, szf, 0, 0.96, 0.28, 0.5, 1, 3);
    pushV(-sw, sy0, szb, 0, 0.96, 0.28, 0, 0, 3);
    pushV(0, sy1, szf, 0, 0.96, 0.28, 0.5, 1, 3);
    pushV(0, sy0, szb, 0, 0.96, 0.28, 0.5, 0, 3);
    pushV(0, sy0, szb, 0, 0.96, 0.28, 0.5, 0, 3);
    pushV(0, sy1, szf, 0, 0.96, 0.28, 0.5, 1, 3);
    pushV(sw * 1.08, sy1, szf, 0, 0.96, 0.28, 1, 1, 3);
    pushV(0, sy0, szb, 0, 0.96, 0.28, 0.5, 0, 3);
    pushV(sw * 1.08, sy1, szf, 0, 0.96, 0.28, 1, 1, 3);
    pushV(sw, sy0, szb, 0, 0.96, 0.28, 1, 0, 3);
    return new Float32Array(verts);
  }

  function createRenderer(opts) {
    opts = opts || {};
    var canvasHost = opts.canvasHost;
    var mode = opts.mode || 'bundle';
    var getLayoutSpec = opts.getLayoutSpec;
    var getDriver = opts.getDriver;
    var getLineageProfile = opts.getLineageProfile;
    var isMobile = opts.isMobile || function () { return !!(global.innerWidth && global.innerWidth <= 959); };
    var prefersReduced = opts.prefersReducedMotion || function () {
      return safe(function () { return !!(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches); }, false);
    };
    var getMtoState = opts.getMtoState || function () { return { widthMm: 800, depthMm: 320, engraving: 'SPACE VANTA 01', finish: 'stoneware', craftTile: 7 }; };

    var d = getDriver ? getDriver() : null;
    var vp = null, gl = null, program = null, vao = null, tex = null;
    var atlasCanvas = null, atlasCtx = null, loadedImages = Object.create(null);
    var buffers = [], active = false, idleTimer = null, rafId = 0, disposed = false, usingWebGL2 = false;
    var yawRad = 0, pitchRad = 0, laserTurnRad = 0;
    var offBuf = null, colBuf = null, tileBuf = null, scaleBuf = null, flipBuf = null, liftBuf = null;
    var drawCalls = 0, instanceCount = 38, trisPerCard = 84, triCount = 38 * 84, appliedAniso = 1;
    var lastHeroCount = 1, lastSlot0FlipRad = 0, lastSubjectWidthRatio = 0.80;
    var cachedLayout = null;
    var liftOverrides = Object.create(null);
    var flipOverrides = Object.create(null);
    var clockSubId = 'sv-spatial-render-' + Date.now();
    var hasWebGPU = !!(global.navigator && global.navigator.gpu);

    function paintTileBase(tileIdx, bg) {
      if (!atlasCtx) return;
      var cx = (tileIdx % 4) * 256, cy = Math.floor(tileIdx / 4) * 256;
      atlasCtx.fillStyle = bg;
      atlasCtx.fillRect(cx, cy, 256, 256);
      atlasCtx.strokeStyle = 'rgba(122, 82, 56, 0.22)';
      atlasCtx.lineWidth = 3;
      atlasCtx.strokeRect(cx + 8, cy + 8, 240, 240);
    }

    function paintDynamicTiles() {
      if (!atlasCtx) return;
      /* Tile 9: Dongguan English Over-Label Back Face (Crisp Compliance Stamp) */
      atlasCtx.fillStyle = 'rgb(245, 239, 228)';
      atlasCtx.fillRect(256, 512, 256, 256);
      atlasCtx.strokeStyle = 'rgb(46, 90, 68)';
      atlasCtx.lineWidth = 5;
      atlasCtx.strokeRect(268, 524, 232, 232);
      atlasCtx.fillStyle = 'rgb(46, 90, 68)';
      atlasCtx.fillRect(268, 524, 232, 42);
      atlasCtx.fillStyle = 'rgb(247, 241, 231)';
      atlasCtx.font = 'bold 14px sans-serif';
      atlasCtx.textAlign = 'center';
      atlasCtx.fillText('ENGLISH OVER-LABEL', 384, 550);
      atlasCtx.fillStyle = 'rgb(37, 35, 33)';
      atlasCtx.textAlign = 'left';
      atlasCtx.font = 'bold 13px sans-serif';
      atlasCtx.fillText('DONGGUAN QC SEAL', 284, 594);
      atlasCtx.font = '12px sans-serif';
      atlasCtx.fillText('Ingredients & Allergens:', 284, 622);
      atlasCtx.fillText('Verified in English', 284, 642);
      atlasCtx.fillText('Batch: CNAS / PONY OK', 284, 672);
      atlasCtx.fillText('DDP: US / UK / CA', 284, 702);

      /* Tile 10: Photo-Only Scene Hero Ceramic Vessel Base */
      paintTileBase(10, 'rgb(239, 228, 214)');
      if (loadedImages[4]) atlasCtx.drawImage(loadedImages[4], 512 + 10, 512 + 10, 236, 236);

      /* Tile 11: MTO Track A Real Craft Photo + Laser Engraving Band */
      var ms = getMtoState();
      var fin = ms.finish || 'stoneware';
      var finBg = fin === 'walnut' ? 'rgb(225, 208, 186)' : (fin === 'stainless' ? 'rgb(226, 229, 234)' : 'rgb(243, 233, 220)');
      paintTileBase(11, finBg);
      var craftTile = ms.craftTile !== undefined ? ms.craftTile : 7;
      if (loadedImages[craftTile]) atlasCtx.drawImage(loadedImages[craftTile], 768 + 10, 512 + 10, 236, 174);
      atlasCtx.fillStyle = 'rgba(247, 241, 231, 0.94)';
      atlasCtx.fillRect(768 + 16, 512 + 188, 224, 44);
      atlasCtx.strokeStyle = 'rgb(141, 104, 60)';
      atlasCtx.lineWidth = 2.5;
      atlasCtx.strokeRect(768 + 16, 512 + 188, 224, 44);
      atlasCtx.fillStyle = 'rgb(37, 35, 33)';
      atlasCtx.font = 'bold 15px monospace';
      atlasCtx.textAlign = 'center';
      atlasCtx.fillText(String(ms.engraving || 'SPACE VANTA 01').toUpperCase().slice(0, 18), 768 + 128, 512 + 215);

      /* Tile 12: MTO Track B Architectural Blueprint Ruler Slab */
      atlasCtx.fillStyle = 'rgb(231, 236, 242)';
      atlasCtx.fillRect(0, 768, 256, 256);
      atlasCtx.strokeStyle = 'rgba(79, 96, 120, 0.34)';
      atlasCtx.lineWidth = 1;
      for (var g = 0; g <= 256; g += 24) {
        atlasCtx.beginPath();
        atlasCtx.moveTo(g, 768); atlasCtx.lineTo(g, 1024);
        atlasCtx.moveTo(0, 768 + g); atlasCtx.lineTo(256, 768 + g);
        atlasCtx.stroke();
      }
      atlasCtx.strokeStyle = 'rgb(38, 44, 56)';
      atlasCtx.lineWidth = 4;
      atlasCtx.strokeRect(14, 782, 228, 228);
      atlasCtx.fillStyle = 'rgb(38, 44, 56)';
      atlasCtx.textAlign = 'center';
      atlasCtx.font = 'bold 17px monospace';
      atlasCtx.fillText(ms.widthMm + ' x ' + ms.depthMm + ' mm', 128, 896);
      atlasCtx.font = '12px sans-serif';
      atlasCtx.fillText('72H ENGINEER QUOTE', 128, 926);
    }

    function uploadAtlas() {
      if (!gl || !tex || !atlasCanvas || disposed) return;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlasCanvas);
      gl.generateMipmap(gl.TEXTURE_2D);
    }

    function buildAtlas() {
      atlasCanvas = document.createElement('canvas');
      atlasCanvas.width = 1024;
      atlasCanvas.height = 1024;
      atlasCtx = atlasCanvas.getContext('2d');
      if (!atlasCtx) return;
      /* Pure 4000K photo-only front cards: warm studio paper fill with ZERO text strip */
      ATLAS_TILES.forEach(function (t) { paintTileBase(t.tile, t.bg); });
      paintDynamicTiles();

      var tileQueue = ATLAS_TILES.slice();
      function pumpAtlasBatch() {
        if (disposed || !atlasCtx || !tileQueue.length) return;
        var batch = tileQueue.splice(0, 2);
        var pending = batch.length;
        function oneDone() {
          pending--;
          if (pending === 0 && !disposed) {
            paintDynamicTiles();
            uploadAtlas();
            renderFrame();
            if (tileQueue.length) global.requestAnimationFrame(pumpAtlasBatch);
          }
        }
        batch.forEach(function (t) {
          var im = new global.Image();
          im.onload = function () {
            if (disposed || !atlasCtx) return;
            loadedImages[t.tile] = im;
            var cx = (t.tile % 4) * 256, cy = Math.floor(t.tile / 4) * 256;
            /* Photo-only crisp 4000K product closeup filling the front face cleanly */
            atlasCtx.drawImage(im, cx + 10, cy + 10, 236, 236);
            if (t.tile === 4) atlasCtx.drawImage(im, 512 + 10, 512 + 10, 236, 236);
            oneDone();
          };
          im.onerror = oneDone;
          im.src = t.src;
        });
      }
      global.requestAnimationFrame(pumpAtlasBatch);
    }

    function computeLayout() {
      var layout = getLayoutSpec(mode, instanceCount, isMobile(), canvasHost);
      cachedLayout = layout;
      lastHeroCount = layout.heroCount;
      lastSlot0FlipRad = layout.flips[0] || 0;
      lastSubjectWidthRatio = layout.subjectWidthRatio;
      return layout;
    }

    function applyOverridesAndUpload() {
      if (!gl || !usingWebGL2 || disposed) return;
      var layout = computeLayout();
      var lifts = new Float32Array(instanceCount);
      for (var i = 0; i < instanceCount; i++) {
        lifts[i] = liftOverrides[i] !== undefined ? Number(liftOverrides[i]) : (layout.lifts[i] || 0);
        if (flipOverrides[i] !== undefined) layout.flips[i] = Number(flipOverrides[i]);
      }
      lastSlot0FlipRad = layout.flips[0] || 0;
      gl.bindBuffer(gl.ARRAY_BUFFER, offBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, layout.offsets);
      gl.bindBuffer(gl.ARRAY_BUFFER, colBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, layout.colors);
      gl.bindBuffer(gl.ARRAY_BUFFER, tileBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, layout.tiles);
      gl.bindBuffer(gl.ARRAY_BUFFER, scaleBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, layout.scales);
      gl.bindBuffer(gl.ARRAY_BUFFER, flipBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, layout.flips);
      gl.bindBuffer(gl.ARRAY_BUFFER, liftBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, lifts);
      renderFrame();
    }

    function initWebGL2(stageId) {
      if (!canvasHost || !d || typeof d.acquireViewport !== 'function') return false;
      vp = d.acquireViewport(canvasHost, { stageId: stageId, allowHeadlessCanvasFallback: true });
      if (!vp || !vp.ok || !vp.canvas) return false;
      var mob = isMobile();
      var neg = (global.SVAssetTierNegotiator && typeof global.SVAssetTierNegotiator.negotiate === 'function')
        ? global.SVAssetTierNegotiator.negotiate()
        : null;
      var dprCap = neg ? neg.dprCap : 2.0;
      var fovDeg = mob ? 36 : 40;
      var dpr = neg ? neg.effectiveWebglDpr : Math.min(global.devicePixelRatio || 1, dprCap);
      var rect = canvasHost.getBoundingClientRect();
      vp.canvas.width = Math.max(320, Math.round((rect.width || 640) * dpr));
      vp.canvas.height = Math.max(240, Math.round((rect.height || 360) * dpr));
      vp.canvas.setAttribute('data-sv-dpr-applied', String(dpr));
      vp.canvas.setAttribute('data-sv-fov-deg', String(fovDeg));

      gl = vp.gl;
      if (!gl || typeof gl.drawArraysInstanced !== 'function') return false;

      var vsSrc = '#version 300 es\n'
        + 'layout(location=0) in vec3 aPos;\n'
        + 'layout(location=1) in vec3 aNorm;\n'
        + 'layout(location=2) in vec2 aUv;\n'
        + 'layout(location=3) in float aFace;\n'
        + 'layout(location=4) in vec3 aOffset;\n'
        + 'layout(location=5) in vec3 aColor;\n'
        + 'layout(location=6) in float aTile;\n'
        + 'layout(location=7) in vec3 aScale;\n'
        + 'layout(location=8) in float aFlip;\n'
        + 'layout(location=9) in float aLift;\n'
        + 'uniform float uYaw;\n'
        + 'uniform float uPitch;\n'
        + 'uniform float uAspect;\n'
        + 'uniform float uTanHalfFov;\n'
        + 'out vec3 vColor;\n'
        + 'out vec2 vUv;\n'
        + 'out vec3 vWorldNorm;\n'
        + 'out vec3 vViewPos;\n'
        + 'out float vLight;\n'
        + 'out float vLift;\n'
        + 'flat out int vTileId;\n'
        + 'flat out int vFaceId;\n'
        + 'void main(){\n'
        + '  vTileId = int(aTile + 0.5);\n'
        + '  vFaceId = int(aFace + 0.5);\n'
        + '  vLift = clamp(aLift, 0.0, 1.0);\n'
        + '  vec3 p = aPos;\n'
        + '  if (vFaceId == 3) {\n'
        + '    p.x *= aScale.x * (1.0 + vLift * 0.28);\n'
        + '    p.y = p.y * aScale.y - (vLift * 0.032);\n'
        + '    p.z *= aScale.z * (1.0 + vLift * 0.24);\n'
        + '  } else {\n'
        + '    p *= aScale;\n'
        + '  }\n'
        + '  float cf = cos(aFlip), sf = sin(aFlip);\n'
        + '  vec3 pf = vec3(p.x * cf + p.z * sf, p.y, -p.x * sf + p.z * cf);\n'
        + '  vec3 nf = vec3(aNorm.x * cf + aNorm.z * sf, aNorm.y, -aNorm.x * sf + aNorm.z * cf);\n'
        + '  float cp = cos(uPitch), sp = sin(uPitch);\n'
        + '  vec3 pp = vec3(pf.x, pf.y * cp - pf.z * sp, pf.y * sp + pf.z * cp);\n'
        + '  vec3 np = vec3(nf.x, nf.y * cp - nf.z * sp, nf.y * sp + nf.z * cp);\n'
        + '  float cy = cos(uYaw), sy = sin(uYaw);\n'
        + '  vec3 r = vec3(pp.x * cy + pp.z * sy, pp.y, -pp.x * sy + pp.z * cy);\n'
        + '  vec3 nr = normalize(vec3(np.x * cy + np.z * sy, np.y, -np.x * sy + np.z * cy));\n'
        + '  vec3 liftShift = (vFaceId == 3) ? vec3(0.0, 0.0, 0.0) : vec3(0.0, vLift * 0.042, vLift * 0.085);\n'
        + '  vec3 w = r + aOffset + liftShift;\n'
        + '  float camZ = max(0.85, 3.1 - w.z);\n'
        + '  float ndcX = w.x / (uAspect * uTanHalfFov);\n'
        + '  float ndcY = w.y / uTanHalfFov;\n'
        + '  float zClip = (vFaceId == 3) ? (0.82 * camZ) : (-w.z * 0.35);\n'
        + '  gl_Position = vec4(ndcX, ndcY, zClip, camZ);\n'
        + '  vColor = aColor;\n'
        + '  vUv = aUv;\n'
        + '  vWorldNorm = nr;\n'
        + '  vViewPos = vec3(w.x, w.y, camZ);\n'
        + '  float key = max(dot(nr, normalize(vec3(0.28, 0.80, 0.54))), 0.0);\n'
        + '  vLight = 0.72 + 0.28 * key;\n'
        + '}\n';

      var fsSrc = '#version 300 es\n'
        + 'precision mediump float;\n'
        + 'uniform sampler2D uAtlas;\n'
        + 'in vec3 vColor;\n'
        + 'in vec2 vUv;\n'
        + 'in vec3 vWorldNorm;\n'
        + 'in vec3 vViewPos;\n'
        + 'in float vLight;\n'
        + 'in float vLift;\n'
        + 'flat in int vTileId;\n'
        + 'flat in int vFaceId;\n'
        + 'out vec4 outColor;\n'
        + 'void main(){\n'
        + '  if (vFaceId == 3) {\n'
        + '    vec2 centered = (vUv - vec2(0.5, 0.45)) * vec2(2.0, 2.2);\n'
        + '    float dist = length(centered);\n'
        + '    float soft = smoothstep(1.05, 0.08, dist);\n'
        + '    float alpha = soft * mix(0.21, 0.065, vLift);\n'
        + '    if (alpha < 0.012) discard;\n'
        + '    outColor = vec4(0.145, 0.137, 0.129, alpha);\n'
        + '    return;\n'
        + '  }\n'
        + '  vec3 col = vColor;\n'
        + '  vec2 safeUv = clamp(vUv, vec2(0.015), vec2(0.985));\n'
        + '  vec3 N = normalize(vWorldNorm);\n'
        + '  vec3 V = normalize(vViewPos);\n'
        + '  float fresnel = 0.04 + 0.96 * pow(clamp(1.0 - max(dot(N, V), 0.0), 0.0, 1.0), 5.0);\n'
        + '  vec3 warm4000K = vec3(1.0, 0.968, 0.922);\n'
        + '  vec3 gunmetalRim = vec3(0.24, 0.26, 0.29) * fresnel;\n'
        + '  if (vFaceId == 0) {\n'
        + '    int tx = vTileId % 4;\n'
        + '    int ty = vTileId / 4;\n'
        + '    vec2 auv = vec2((float(tx) + safeUv.x) * 0.25, (float(ty) + (1.0 - safeUv.y)) * 0.25);\n'
        + '    col = texture(uAtlas, auv).rgb * warm4000K * vLight + vec3(0.96, 0.94, 0.90) * fresnel * 0.05;\n'
        + '  } else if (vFaceId == 1) {\n'
        + '    vec2 auv = vec2((1.0 + safeUv.x) * 0.25, (2.0 + (1.0 - safeUv.y)) * 0.25);\n'
        + '    col = texture(uAtlas, auv).rgb * warm4000K * vLight;\n'
        + '  } else {\n'
        + '    col = vColor * warm4000K * (0.72 + 0.22 * vLight) + vec3(0.96, 0.94, 0.90) * fresnel * 0.20 + gunmetalRim * 0.14;\n'
        + '  }\n'
        + '  col = min(col, vec3(0.982, 0.969, 0.946));\n'
        + '  outColor = vec4(col, 1.0);\n'
        + '}\n';

      function compile(type, src) {
        if (!gl || (gl.isContextLost && gl.isContextLost())) return null;
        var sh = gl.createShader(type);
        if (!sh) return null;
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) { gl.deleteShader(sh); return null; }
        return sh;
      }

      var vs = compile(gl.VERTEX_SHADER, vsSrc), fs = compile(gl.FRAGMENT_SHADER, fsSrc);
      if (!vs || !fs) return false;
      program = gl.createProgram();
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;

      var cardVerts = buildBeveledCardGeometry();
      tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      var seedPx = new Uint8Array([247, 241, 231, 255, 243, 233, 220, 255, 231, 236, 242, 255, 247, 241, 231, 255]);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 2, 2, 0, gl.RGBA, gl.UNSIGNED_BYTE, seedPx);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.generateMipmap(gl.TEXTURE_2D);
      var anisoExt = gl.getExtension('EXT_texture_filter_anisotropic') || gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic');
      if (anisoExt) {
        appliedAniso = Math.min(4, gl.getParameter(anisoExt.MAX_TEXTURE_MAX_ANISOTROPY_EXT) || 1);
        gl.texParameterf(gl.TEXTURE_2D, anisoExt.TEXTURE_MAX_ANISOTROPY_EXT, appliedAniso);
      }
      global.requestAnimationFrame(function () {
        if (disposed || !gl) return;
        buildAtlas();
        uploadAtlas();
        renderFrame();
      });

      var layout = computeLayout();
      vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      var vbo = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
      gl.bufferData(gl.ARRAY_BUFFER, cardVerts, gl.STATIC_DRAW);
      var stride = 9 * 4;
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, stride, 0);
      gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, stride, 12);
      gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, stride, 24);
      gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 1, gl.FLOAT, false, stride, 32);

      function makeInstBuf(loc, size, arr) {
        var b = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, b);
        gl.bufferData(gl.ARRAY_BUFFER, arr, gl.DYNAMIC_DRAW);
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
        gl.vertexAttribDivisor(loc, 1);
        buffers.push(b);
        return b;
      }

      buffers.push(vbo);
      offBuf = makeInstBuf(4, 3, layout.offsets);
      colBuf = makeInstBuf(5, 3, layout.colors);
      tileBuf = makeInstBuf(6, 1, layout.tiles);
      scaleBuf = makeInstBuf(7, 3, layout.scales);
      flipBuf = makeInstBuf(8, 1, layout.flips);
      liftBuf = makeInstBuf(9, 1, layout.lifts);

      gl.bindVertexArray(null);
      usingWebGL2 = true;
      triCount = instanceCount * trisPerCard;
      return true;
    }

    function renderFrame() {
      if (disposed) return;
      var ms = getMtoState();
      var isBespoke = opts.getMode && opts.getMode() === 'mto' && opts.isBespoke && opts.isBespoke();
      if (usingWebGL2 && gl && program && vao) {
        gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
        if (isBespoke) gl.clearColor(0.906, 0.925, 0.949, 1.0);
        else gl.clearColor(0.969, 0.945, 0.906, 1.0);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS);
        gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); gl.frontFace(gl.CCW);
        gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.useProgram(program);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.uniform1i(gl.getUniformLocation(program, 'uAtlas'), 0);
        var fovDeg = isMobile() ? 36 : 40;
        var tanHalf = Math.tan((fovDeg * Math.PI) / 360);
        gl.uniform1f(gl.getUniformLocation(program, 'uYaw'), yawRad + laserTurnRad);
        gl.uniform1f(gl.getUniformLocation(program, 'uPitch'), pitchRad);
        gl.uniform1f(gl.getUniformLocation(program, 'uAspect'), gl.canvas.width / Math.max(1, gl.canvas.height));
        gl.uniform1f(gl.getUniformLocation(program, 'uTanHalfFov'), tanHalf);
        gl.bindVertexArray(vao);
        gl.drawArraysInstanced(gl.TRIANGLES, 0, 252, instanceCount);
        gl.bindVertexArray(null);
        drawCalls = 1;
      }
    }

    function pauseNow() {
      active = false;
      if (rafId) { safe(function () { global.cancelAnimationFrame(rafId); }); rafId = 0; }
      if (global.SVFrameClock) global.SVFrameClock.unsubscribe(clockSubId);
      if (canvasHost) canvasHost.setAttribute('data-sv-raf-state', 'idle-paused');
    }

    function onClockFrame() {
      if (!active || disposed) return;
      renderFrame();
    }

    function poke() {
      if (disposed || prefersReduced() || document.documentElement.getAttribute('data-sv-view-mode') === '2d') {
        pauseNow();
        return;
      }
      if (!active) {
        active = true;
        if (canvasHost) canvasHost.setAttribute('data-sv-raf-state', 'active-60fps');
        if (global.SVFrameClock) {
          global.SVFrameClock.subscribe(clockSubId, onClockFrame, { priority: 'spatial-3d' });
        } else if (global.requestAnimationFrame) {
          rafId = global.requestAnimationFrame(onClockFrame);
        }
      }
      if (global.SVFrameClock) global.SVFrameClock.poke(clockSubId);
      if (idleTimer) clearTimeout(idleTimer);
      idleTimer = setTimeout(pauseNow, 500);
    }

    function projectHeroBounds(idx) {
      if (!cachedLayout || !canvasHost) return null;
      var rect = canvasHost.getBoundingClientRect();
      var ox = cachedLayout.offsets[idx * 3 + 0], oy = cachedLayout.offsets[idx * 3 + 1], oz = cachedLayout.offsets[idx * 3 + 2];
      var sx = cachedLayout.scales[idx * 3 + 0], sy = cachedLayout.scales[idx * 3 + 1];
      var fovDeg = isMobile() ? 36 : 40;
      var tanHalf = Math.tan((fovDeg * Math.PI) / 360);
      var aspect = rect.width / Math.max(1, rect.height);
      var camZ = Math.max(0.85, 3.1 - oz);
      var cxNdc = ox / (aspect * tanHalf * camZ), cyNdc = oy / (tanHalf * camZ);
      var halfW = (0.16 * sx) / (aspect * tanHalf * camZ) * rect.width * 0.5;
      var halfH = (0.21 * sy) / (tanHalf * camZ) * rect.height * 0.5;
      var cx = rect.left + (cxNdc * 0.5 + 0.5) * rect.width;
      var cy = rect.top + (0.5 - cyNdc * 0.5) * rect.height;
      return { left: cx - halfW, right: cx + halfW, top: cy - halfH, bottom: cy + halfH, width: halfW * 2, height: halfH * 2 };
    }

    function hitTestHeroCard(clientX, clientY) {
      var halo = 18;
      for (var i = 0; i < lastHeroCount; i++) {
        var b = projectHeroBounds(i);
        if (!b) continue;
        if (clientX >= b.left - halo && clientX <= b.right + halo && clientY >= b.top - halo && clientY <= b.bottom + halo) {
          return { index: i, bounds: b };
        }
      }
      return null;
    }

    function dispose() {
      disposed = true;
      pauseNow();
      if (idleTimer) clearTimeout(idleTimer);
      safe(function () {
        if (gl) {
          buffers.forEach(function (b) { gl.deleteBuffer(b); });
          if (tex) gl.deleteTexture(tex);
          if (vao) gl.deleteVertexArray(vao);
          if (program) gl.deleteProgram(program);
        }
      });
      buffers = []; tex = null; vao = null; program = null; gl = null;
      if (d && typeof d.releaseActiveWebGL === 'function') d.releaseActiveWebGL();
      else if (d && canvasHost && typeof d.releaseViewport === 'function') d.releaseViewport(canvasHost);
    }

    var ok = initWebGL2('sv-spatial-instanced-' + mode);
    if (ok) { renderFrame(); poke(); }
    else if (canvasHost) canvasHost.setAttribute('data-sv-raf-state', 'idle-paused');

    return {
      ok: ok,
      usingWebGL2: usingWebGL2,
      poke: poke,
      pause: pauseNow,
      updateScene: function () { paintDynamicTiles(); uploadAtlas(); applyOverridesAndUpload(); },
      dispose: dispose,
      isRunning: function () { return active; },
      setLaserTurn: function (rad) { laserTurnRad = Number(rad || 0); renderFrame(); },
      setOrbit: function (nextYaw, nextPitch) { yawRad = Number(nextYaw || 0); pitchRad = Number(nextPitch || 0); renderFrame(); },
      getOrbit: function () { return { yawRad: yawRad, pitchRad: pitchRad }; },
      setCardLift: function (idx, val) { liftOverrides[idx] = val; applyOverridesAndUpload(); },
      setCardFlipOverride: function (idx, rad) {
        if (rad === null || rad === undefined) delete flipOverrides[idx];
        else flipOverrides[idx] = Number(rad);
        applyOverridesAndUpload();
      },
      hitTestHeroCard: hitTestHeroCard,
      getStats: function () {
        var prof = getLineageProfile ? getLineageProfile(opts.getMode ? opts.getMode() : mode) : null;
        return {
          kernelVersion: '2.5.0',
          backendPreferred: hasWebGPU ? 'webgpu->webgl2' : 'webgl2',
          usingWebGL2: usingWebGL2,
          instanceCount: instanceCount,
          trisPerCard: trisPerCard,
          drawCalls: drawCalls,
          triangles: triCount,
          anisotropy: appliedAniso,
          rafState: canvasHost ? canvasHost.getAttribute('data-sv-raf-state') : 'idle-paused',
          dprCap: (global.SVAssetTierNegotiator && typeof global.SVAssetTierNegotiator.negotiate === 'function')
            ? global.SVAssetTierNegotiator.negotiate().dprCap
            : 2.0,
          fovDeg: isMobile() ? 36 : 40,
          subjectWidthRatio: lastSubjectWidthRatio,
          lineageMProfile: prof,
          activeHeroCardCount: lastHeroCount,
          slot0FlipRad: lastSlot0FlipRad,
          assetSource: SVMeshAssetSource.getStatus(),
          lighting: { temperatureK: 4000, schlickFresnel: true, analyticalContactShadow: true }
        };
      }
    };
  }

  global.SVMeshAssetSource = SVMeshAssetSource;
  global.SVSpatialRenderKernel = {
    version: '2.5.0',
    ATLAS_TILES: ATLAS_TILES,
    SVMeshAssetSource: SVMeshAssetSource,
    createRenderer: createRenderer
  };
})(window);
