/* ============================================================================
 * Space Vanta Theme v2.0 — SV-Spatial-Preset-Registry (v2.5.0)
 * Path: web/public/sv-templates/sv-spatial-preset-registry.js
 * Purpose:
 *   Declarative preset registry allowing existing (Bundle/MTO/Scene) and future
 *   templates/smart modules to inherit debox stage, 4000K lighting, anti-misorbit
 *   physics, and SEO isolation with zero duplicate boilerplate.
 * ============================================================================ */
(function (global) {
  'use strict';

  var pathname = (global.location && global.location.pathname) || '';
  if (/^(\/[a-z]{2,3}-[a-z]{2})?\/checkout(\/|$)/i.test(pathname)) return;
  if (global.SVSpatialKernel && global.SVSpatialKernel.version === '2.5.0') return;

  var presets = Object.create(null);
  var modeToPreset = Object.create(null);

  function registerPreset(idOrConfig, maybeConfig) {
    var cfg = typeof idOrConfig === 'string' ? Object.assign({ id: idOrConfig }, maybeConfig || {}) : (idOrConfig || {});
    var id = String(cfg.id || '').trim();
    if (!id) return { ok: false, reason: 'MISSING_PRESET_ID' };
    var phys = global.SVTactilePhysicsKernel;
    var zeta = cfg.zeta !== undefined ? Number(cfg.zeta) : 0.88;
    if (phys && typeof phys.validateZeta === 'function') {
      var zv = phys.validateZeta(zeta);
      if (!zv.ok) return { ok: false, reason: zv.reason, id: id };
    }
    var entry = Object.freeze(Object.assign({
      id: id,
      mode: cfg.mode || 'bundle',
      lineageModel: cfg.lineageModel || 'M-Bundle',
      zeta: zeta,
      photoOnlyFront: cfg.photoOnlyFront !== false,
      yawSensitivityRadPerPx: cfg.yawSensitivityRadPerPx || 0.0038,
      yawClampDeg: cfg.yawClampDeg || [-24, 24],
      pitchClampDeg: cfg.pitchClampDeg || [-8, 10],
      dragDeadzonePx: cfg.dragDeadzonePx || 10,
      cardGrabLocksOrbit: cfg.cardGrabLocksOrbit !== false,
      assetMode: cfg.assetMode || 'procedural-atlas',
      idleFreezeMs: 500
    }, cfg));
    presets[id] = entry;
    modeToPreset[entry.mode] = id;
    return { ok: true, id: id, preset: entry };
  }

  function getPreset(id) {
    return presets[String(id || '')] || null;
  }

  function resolveByMode(mode) {
    var key = modeToPreset[String(mode || 'bundle')] || 'bundle-studio-v25';
    return presets[key] || null;
  }

  function listPresets() {
    return Object.keys(presets).map(function (k) { return presets[k]; });
  }

  registerPreset('bundle-studio-v25', {
    mode: 'bundle',
    lineageModel: 'M-Bundle',
    zeta: 0.88,
    surfaceMode: 'debox-edge-to-edge',
    railAnchorsCount: 6,
    photoOnlyFront: true,
    continuousFollowFlip: true,
    quickDockSources: ['current-pool', 'cross-pool', 'scene']
  });

  registerPreset('mto-studio-v25', {
    mode: 'mto',
    lineageModel: 'M-MTO',
    zeta: 0.92,
    surfaceMode: 'debox-dual-track',
    ratchetStepMm: 50,
    engraveSweepMs: 340,
    engraveTurnDeg: 8
  });

  registerPreset('scene-studio-v25', {
    mode: 'scene',
    lineageModel: 'M-Scene',
    zeta: 0.95,
    surfaceMode: 'debox-editorial-stage',
    formation: '1-hero-plus-n-cards',
    photoOnlyFront: true
  });

  var SVSpatialKernel = {
    version: '2.5.0',
    registerPreset: registerPreset,
    getPreset: getPreset,
    resolveByMode: resolveByMode,
    listPresets: listPresets,
    getSubKernels: function () {
      return {
        renderKernel: global.SVSpatialRenderKernel ? global.SVSpatialRenderKernel.version : null,
        physicsKernel: global.SVTactilePhysicsKernel ? global.SVTactilePhysicsKernel.version : null,
        presetRegistry: '2.5.0',
        frameClock: global.SVFrameClock ? '1.1.0' : null
      };
    }
  };

  global.SVSpatialPresetRegistry = SVSpatialKernel;
  global.SVSpatialKernel = SVSpatialKernel;
})(window);
